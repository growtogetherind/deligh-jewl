// api/send-sms.js — Vercel Serverless Function
// Sends transactional SMS notifications to customers via Fast2SMS.

import { verifyAdmin } from './utils/auth.js';

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    await verifyAdmin(request);
  } catch (authError) {
    return response.status(authError.statusCode || 401).json({ error: authError.message });
  }

  const { phoneNumber, customerName, orderId, amount } = request.body || {};

  if (!phoneNumber || !customerName || !orderId || !amount) {
    return response.status(400).json({ error: 'Missing required parameters' });
  }

  const API_KEY = process.env.FAST2SMS_API_KEY || process.env.VITE_FAST2SMS_API_KEY;
  const SENDER_ID = process.env.FAST2SMS_SENDER_ID || process.env.VITE_FAST2SMS_SENDER_ID || "FSTSMS";

  if (!API_KEY) {
    return response.status(200).json({ skipped: true, message: 'Fast2SMS API Key not configured on server' });
  }

  const cleanPhone = phoneNumber.replace(/\D/g, "").slice(-10);
  const message = `Dear ${customerName}, your Delight Jewellery order #${orderId} of Rs. ${Math.round(amount)} has been successfully placed. Thank you for choosing Delight Jewellery!`;

  try {
    const params = new URLSearchParams();
    params.append("route", "q");
    params.append("message", message);
    params.append("numbers", cleanPhone);
    params.append("language", "english");
    params.append("flash", "0");

    if (SENDER_ID) {
      params.append("sender_id", SENDER_ID);
    }

    const fast2smsResponse = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        "authorization": API_KEY,
        "Content-Type": "application/x-www-form-urlencoded",
        "Cache-Control": "no-cache"
      },
      body: params
    });

    const data = await fast2smsResponse.json();

    if (!data.return) {
      return response.status(400).json({ error: 'Fast2SMS returned failure', details: data });
    }

    return response.status(200).json({ success: true, message: 'SMS sent successfully' });
  } catch (error) {
    console.error("Fast2SMS Proxy Error:", error);
    return response.status(500).json({ error: 'Internal Server Error' });
  }
}

