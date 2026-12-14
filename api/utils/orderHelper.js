import { db, admin } from './auth.js';

export async function confirmOrder(orderId, paymentId) {
  if (!db) {
    console.warn("Firestore db not initialized in serverless environment. Skipping server-side confirmOrder.");
    return { success: true, warning: 'Database client not initialized' };
  }

  const orderRef = db.collection('orders').doc(orderId);

  // 1. Transaction to update status and decrement stock
  let orderData;
  try {
    await db.runTransaction(async (transaction) => {
      const orderDoc = await transaction.get(orderRef);
      if (!orderDoc.exists) {
        throw new Error('Order not found');
      }
      
      orderData = orderDoc.data();
      if (orderData.status === 'confirmed') {
        return; // Already confirmed, exit early
      }

      // Update order status to confirmed
      transaction.update(orderRef, {
        status: 'confirmed',
        razorpay_payment_id: paymentId,
        updated_at: admin.firestore.FieldValue.serverTimestamp()
      });

      // Decrement stock for jewellery items
      const items = orderData.order_items || [];
      for (const item of items) {
        const pid = item.product_id;
        const qty = item.quantity || 1;
        if (pid && !pid.startsWith('custom-')) {
          const productRef = db.collection('products').doc(pid);
          const productDoc = await transaction.get(productRef);
          if (productDoc.exists) {
            const currentStock = Number(productDoc.data().stock_quantity || 0);
            transaction.update(productRef, {
              stock_quantity: Math.max(0, currentStock - qty),
              updated_at: admin.firestore.FieldValue.serverTimestamp()
            });
          }
        }
      }
    });
  } catch (error) {
    console.error(`Transaction failed for order ${orderId}:`, error);
    if (error.message === 'Order not found') {
      return { success: false, error: 'Order not found' };
    }
  }

  // Refresh order document
  const freshDoc = await orderRef.get();
  orderData = freshDoc.data();
  
  if (!orderData || orderData.status !== 'confirmed') {
    return { success: false, error: 'Order confirmation failed.' };
  }

  // Ensure payment ID is recorded
  if (orderData.razorpay_payment_id !== paymentId) {
    await orderRef.update({ razorpay_payment_id: paymentId });
  }

  // Idempotence: check if already processed notifications
  if (orderData.processed_at) {
    return { success: true, alreadyProcessed: true };
  }

  await orderRef.update({
    processed_at: admin.firestore.FieldValue.serverTimestamp()
  });

  const items = orderData.order_items || [];
  const address = orderData.shipping_address || {};

  // 2. Prepare Telegram Notification
  let itemsDetail = '';
  const primaryImages = [];

  items.forEach((item, index) => {
    const qty = item.quantity || 1;
    const metal = item.selected_metal || item.metal || '18K Gold';
    const size = item.selected_size || item.size || 'Standard';
    const purity = item.purity || 'Hallmarked';

    if (item.image || item.primary_image) {
      primaryImages.push(item.image || item.primary_image);
    }

    itemsDetail += `\n*${index + 1}. ${item.product_name || 'Fine Jewellery'}*\n`;
    itemsDetail += `   • *Metal / Purity:* ${metal} (${purity})\n`;
    itemsDetail += `   • *Size / Dimensions:* ${size}\n`;
    itemsDetail += `   • *Qty:* ${qty} x ₹${Number(item.price).toLocaleString()} = ₹${(Number(item.price) * qty).toLocaleString()}\n`;
    if (item.hasGiftBox) {
      itemsDetail += `   • *Add-on:* Luxury Velvet Gift Box (+₹99)\n`;
    }
    if (item.engraving_text) {
      itemsDetail += `   • *Custom Engraving:* "${item.engraving_text}"\n`;
    }
  });

  const orderShort = orderId.slice(0, 8).toUpperCase();
  const fullOrderDescription = `✨ *New Order Placed — Delight Jewellery!*
━━━━━━━━━━━━━━━━━━━━
📦 *Order ID:* \`#${orderShort}\`
📅 *Date:* ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
💳 *Payment:* Razorpay (Paid)
🆔 *Payment ID:* \`${paymentId}\`

👤 *Customer Details:*
• *Name:* ${address.name || 'N/A'}
• *Phone:* ${address.phone || 'N/A'}
• *Email:* ${orderData.profiles?.email || address.email || 'N/A'}

📍 *Shipping Destination:*
${address.street || address.address_line1 || ''}, ${address.city || ''}, ${address.state || ''} - *${address.pincode || address.postal_code || ''}*

🛍️ *Order Items:*
${itemsDetail}
━━━━━━━━━━━━━━━━━━━━
💰 *Subtotal:* ₹${Number(orderData.subtotal || orderData.total_amount).toLocaleString()}
${orderData.discount_amount ? `🏷️ *Coupon Discount:* -₹${Number(orderData.discount_amount).toLocaleString()} (${orderData.coupon_code || ''})\n` : ''}
🚚 *Shipping:* ${orderData.shipping_fee ? `₹${orderData.shipping_fee}` : 'FREE'}
💵 *Total Paid:* *₹${Number(orderData.total_amount).toLocaleString()}*
━━━━━━━━━━━━━━━━━━━━`;

  // Send Telegram
  try {
    await sendTelegram(fullOrderDescription, primaryImages[0]);
  } catch (tErr) {
    console.error("Telegram notification error:", tErr);
  }

  // 3. Web Push Notification to Admin Devices
  try {
    await sendAdminWebPush({
      orderId,
      total: orderData.total_amount,
      customerName: address.name,
      productName: items[0]?.product_name || 'Fine Jewellery',
      image: primaryImages[0]
    });
  } catch (pErr) {
    console.error("Web Push notification error:", pErr);
  }

  // 4. Send Customer SMS Confirmation
  if (address.phone) {
    try {
      await sendCustomerSMS(address.phone, address.name || 'Valued Customer', orderShort, orderData.total_amount);
    } catch (sErr) {
      console.error("SMS notification error:", sErr);
    }
  }

  return { success: true };
}

async function sendTelegram(text, photoUrl = null) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN || process.env.VITE_TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID || process.env.VITE_TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.log("Telegram bot token or chat ID not configured.");
    return;
  }

  if (photoUrl && typeof photoUrl === 'string' && photoUrl.startsWith('http')) {
    try {
      const photoRes = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          photo: photoUrl,
          caption: text.slice(0, 1024),
          parse_mode: 'Markdown'
        })
      });
      if (photoRes.ok) {
        if (text.length > 1024) {
          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: text.slice(1024, 4096),
              parse_mode: 'Markdown'
            })
          });
        }
        return;
      }
    } catch (err) {
      console.warn("Telegram sendPhoto failed, fallback to text message:", err);
    }
  }

  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: text.slice(0, 4096),
      parse_mode: 'Markdown'
    })
  });
}

async function sendAdminWebPush(details) {
  if (!db) return;
  const webpush = (await import('web-push')).default;
  
  const VAPID_PUBLIC_KEY = process.env.VITE_VAPID_PUBLIC_KEY;
  const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
  const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:admin@delightjewellery.com';

  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return;

  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

  const payload = JSON.stringify({
    title: `💎 New Order #${String(details.orderId).slice(0, 8).toUpperCase()} (₹${Number(details.total).toLocaleString()})`,
    body: `${details.customerName} placed an order for ${details.productName}. Tap to inspect!`,
    icon: '/logo.webp',
    image: details.image || undefined,
    url: '/admin/orders',
    tag: `order-${details.orderId}`,
    vibrate: [400, 200, 400, 200, 600]
  });

  const subsSnap = await db.collection('admin_push_subscriptions').get();
  subsSnap.forEach(async (doc) => {
    const data = doc.data();
    if (data.endpoint && data.keys) {
      try {
        await webpush.sendNotification({
          endpoint: data.endpoint,
          keys: data.keys
        }, payload);
      } catch (err) {
        if (err.statusCode === 404 || err.statusCode === 410) {
          doc.ref.delete().catch(() => {});
        }
      }
    }
  });
}

async function sendCustomerSMS(phone, name, orderId, amount) {
  const apiKey = process.env.FAST2SMS_API_KEY || process.env.VITE_FAST2SMS_API_KEY;
  if (!apiKey) return;

  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  const message = `Dear ${name}, your Delight Jewellery order #${orderId} of Rs. ${Math.round(amount)} has been confirmed. Thank you for shopping with us!`;

  const params = new URLSearchParams();
  params.append("route", "q");
  params.append("message", message);
  params.append("numbers", cleanPhone);
  params.append("language", "english");
  params.append("flash", "0");

  await fetch("https://www.fast2sms.com/dev/bulkV2", {
    method: "POST",
    headers: {
      "authorization": apiKey,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: params
  });
}

