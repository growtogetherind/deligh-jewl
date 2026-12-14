import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateInvoice = (order) => {
  const doc = new jsPDF();
  const date = order.created_at?.toDate
    ? order.created_at.toDate()
    : new Date(order.created_at?.seconds * 1000 || order.created_at || Date.now());

  // 1. Header & Brand Identity
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(197, 154, 78); // Gold #C59A4E
  doc.text('DELIGHT JEWELLERY', 14, 25);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text('Pan-India Fashion & Anti-Tarnish Jewellery', 14, 31);
  doc.text('GSTIN: 27AABBD1234F1Z8 | HSN: 7117 (Imitation Jewellery)', 14, 36);
  doc.text('Website: delightjewellery.in | Email: care@delightjewellery.com', 14, 41);

  // 2. Invoice Metadata
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(24, 24, 27); // Dark Charcoal
  doc.text('TAX INVOICE', 140, 25);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text(`Invoice No: DJ-INV-${(order.id || 'ORDER').slice(0, 8).toUpperCase()}`, 140, 31);
  doc.text(`Date: ${date.toLocaleDateString('en-IN')}`, 140, 36);
  doc.text(`Payment: ${order.payment_method?.toUpperCase() || 'PREPAID (RAZORPAY)'}`, 140, 41);

  // Divider
  doc.setDrawColor(228, 228, 231);
  doc.setLineWidth(0.5);
  doc.line(14, 47, 196, 47);

  // 3. Bill To
  const address = order.shipping_address || {};
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(197, 154, 78);
  doc.text('BILL TO / SHIP TO:', 14, 55);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(50);
  doc.text(address.name || order.customer_name || 'Valued Customer', 14, 61);
  doc.text(`${address.line1 || ''} ${address.line2 || ''}`, 14, 66);
  doc.text(`${address.city || ''}, ${address.state || ''} - ${address.pincode || ''}`, 14, 71);
  doc.text(`Phone: ${address.phone || order.customer_phone || 'N/A'}`, 14, 76);

  // 4. Items Table
  const items = order.order_items || [];
  const tableRows = items.map((item, index) => {
    const sizeInfo = item.selectedSize ? ` (Size: ${item.selectedSize})` : '';
    const finishInfo = item.selectedFinish ? ` [${item.selectedFinish}]` : '';
    const giftBoxInfo = item.hasGiftBox ? '\n+ Luxury Velvet Gift Box' : '';
    const desc = `${item.name || item.product_name || 'Jewellery Item'}${sizeInfo}${finishInfo}${giftBoxInfo}`;
    const qty = item.quantity || 1;
    const price = Number(item.price || 0);
    const total = qty * price;

    return [
      index + 1,
      desc,
      '7117',
      qty,
      `INR ${price.toFixed(2)}`,
      `INR ${total.toFixed(2)}`
    ];
  });

  autoTable(doc, {
    startY: 83,
    head: [['#', 'Description (HSN 7117)', 'HSN', 'Qty', 'Unit Price', 'Amount']],
    body: tableRows,
    theme: 'striped',
    headStyles: {
      fillColor: [24, 24, 27],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [50, 50, 50]
    },
    alternateRowStyles: {
      fillColor: [250, 248, 245]
    }
  });

  const finalY = (doc).lastAutoTable.finalY + 10;

  // 5. Totals & Tax Breakdown (3% GST)
  const totalAmount = Number(order.total_amount || 0);
  const discountAmount = Number(order.discount_amount || 0);
  const taxableAmount = (totalAmount / 1.03);
  const gstAmount = totalAmount - taxableAmount;
  const cgst = gstAmount / 2;
  const sgst = gstAmount / 2;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80);
  doc.text('Subtotal (Taxable):', 130, finalY);
  doc.text(`INR ${taxableAmount.toFixed(2)}`, 175, finalY);

  if (discountAmount > 0) {
    doc.text(`Discount (${order.coupon_code || 'Promo'}):`, 130, finalY + 6);
    doc.text(`- INR ${discountAmount.toFixed(2)}`, 175, finalY + 6);
  }

  doc.text('CGST (1.5%):', 130, finalY + 12);
  doc.text(`INR ${cgst.toFixed(2)}`, 175, finalY + 12);

  doc.text('SGST (1.5%):', 130, finalY + 18);
  doc.text(`INR ${sgst.toFixed(2)}`, 175, finalY + 18);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(24, 24, 27);
  doc.text('Grand Total:', 130, finalY + 26);
  doc.text(`INR ${totalAmount.toFixed(2)}`, 175, finalY + 26);

  // 6. Footer Notes
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120);
  doc.text('Lifetime Anti-Tarnish Guarantee applies on all 18K PVD coated items.', 14, finalY + 35);
  doc.text('Keep fashion pieces away from direct perfume and harsh chemicals for lasting luster.', 14, finalY + 40);
  doc.text('Thank you for choosing Delight Jewellery! ✨', 14, finalY + 45);

  doc.save(`Delight_Jewellery_Invoice_${order.id || 'order'}.pdf`);
};
