// api/notify-telegram.js — Vercel Serverless Function
// Proxies admin notifications to Telegram so the bot token and chat id never reach client devices.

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

  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || process.env.VITE_TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID || process.env.VITE_TELEGRAM_CHAT_ID;

  if (!BOT_TOKEN || !CHAT_ID) {
    return response.status(200).json({ success: false, skipped: true, reason: 'not_configured' });
  }

  const { message, photo_url, photos, reply_markup } = request.body || {};

  if (!message || typeof message !== 'string') {
    return response.status(400).json({ error: 'A non-empty "message" string is required.' });
  }

  const text = message.slice(0, 4096);
  const photoList = Array.isArray(photos) ? photos.filter(Boolean) : (photo_url ? [photo_url] : []);

  try {
    if (photoList.length > 0) {
      for (let i = 0; i < photoList.length; i++) {
        const photo = photoList[i];
        const isFirst = (i === 0);
        const caption = isFirst ? text.slice(0, 1024) : '';
        const photoPayload = {
          chat_id: CHAT_ID,
          photo,
          parse_mode: 'Markdown'
        };
        if (caption) photoPayload.caption = caption;
        if (isFirst && reply_markup && typeof reply_markup === 'object') {
          photoPayload.reply_markup = reply_markup;
        }

        try {
          const photoRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(photoPayload),
          });
          const photoData = await photoRes.json().catch(() => ({}));
          if (!photoRes.ok || !photoData.ok) {
            console.warn('Telegram sendPhoto error:', photoData?.description);
            if (isFirst) throw new Error(photoData?.description || 'sendPhoto failed');
          }
        } catch (photoErr) {
          if (isFirst) throw photoErr;
        }
      }

      if (text.length > 1024) {
        await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: CHAT_ID,
            text: text.slice(1024, 4096),
            parse_mode: 'Markdown'
          }),
        });
      }

      return response.status(200).json({ success: true, with_photos: photoList.length });
    }

    const payload = {
      chat_id: CHAT_ID,
      text,
      parse_mode: 'Markdown',
      disable_web_page_preview: false,
    };
    if (reply_markup && typeof reply_markup === 'object') {
      payload.reply_markup = reply_markup;
    }

    const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await tgRes.json().catch(() => ({}));
    if (!tgRes.ok || !data.ok) {
      console.warn('Telegram sendMessage failed:', data);
      return response.status(tgRes.status || 500).json({
        error: data?.description || 'Telegram notification failed.',
      });
    }

    return response.status(200).json({ success: true, message_id: data.result?.message_id });
  } catch (error) {
    console.error('notify-telegram internal error:', error);
    return response.status(500).json({ error: error.message || 'Failed to dispatch Telegram message.' });
  }
}

