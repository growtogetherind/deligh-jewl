// api/send-order-push.js — Vercel Serverless Function
// Sends OS Lock Screen Push Notifications directly to registered Admin devices via Web Push.

import webpush from 'web-push';
import { db } from './utils/auth.js';

const VAPID_PUBLIC_KEY = process.env.VITE_VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:admin@delightjewellery.com';

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    VAPID_SUBJECT,
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  );
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    return response.status(200).json({ skipped: true, message: 'VAPID keys not configured.' });
  }

  const { orderId, total, customerName, productName, image, subscriptions } = request.body || {};

  if (!orderId) {
    return response.status(400).json({ error: 'orderId is required' });
  }

  const orderIdShort = String(orderId).slice(0, 8).toUpperCase();
  const amount = Number(total || 0).toLocaleString();
  const customer = customerName || 'Customer';
  const item = productName || 'Fine Jewellery';

  const payload = JSON.stringify({
    title: `🚨 New Order #${orderIdShort} (₹${amount})`,
    body: `${customer} placed an order for ${item}. Tap to review!`,
    icon: '/logo.webp',
    image: image || undefined,
    url: '/admin/orders',
    tag: `order-${orderId}`,
    vibrate: [400, 200, 400, 200, 600]
  });

  let targetSubscriptions = [];

  if (Array.isArray(subscriptions) && subscriptions.length > 0) {
    targetSubscriptions = subscriptions;
  } else if (db) {
    try {
      const snap = await db.collection('admin_push_subscriptions').get();
      snap.forEach(doc => {
        const data = doc.data();
        if (data.endpoint && data.keys) {
          targetSubscriptions.push({
            id: doc.id,
            subscription: {
              endpoint: data.endpoint,
              keys: data.keys
            }
          });
        }
      });
    } catch (err) {
      console.error('Error fetching admin subscriptions:', err);
    }
  }

  if (targetSubscriptions.length === 0) {
    return response.status(200).json({ success: true, count: 0, message: 'No registered admin devices found' });
  }

  const results = await Promise.allSettled(
    targetSubscriptions.map(async ({ id, subscription }) => {
      try {
        await webpush.sendNotification(subscription, payload);
        return { success: true };
      } catch (err) {
        if (err.statusCode === 410 || err.statusCode === 404) {
          if (db && id) {
            await db.collection('admin_push_subscriptions').doc(id).delete().catch(() => {});
          }
        }
        throw err;
      }
    })
  );

  const successful = results.filter(r => r.status === 'fulfilled').length;
  return response.status(200).json({ success: true, sent: successful, total: targetSubscriptions.length });
}

