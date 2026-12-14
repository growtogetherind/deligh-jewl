# Delight Jewellery — Logic Architecture & Integration Report

This document details the complete e-commerce logic transferred and adapted from **`chashmalay.in`** into **`Delight jewellry`**, how the system operates, and what external configurations remain.

---

## 1. What Has Been Implemented

### A. Backend Serverless API (`/api`)
All serverless microservices have been ported, secured, and adapted for jewellery e-commerce:

1. **`api/utils/auth.js`**:
   - Initialises Firebase Admin SDK (supporting both physical `serviceAccountKey.json` and `FIREBASE_SERVICE_ACCOUNT` string/JSON).
   - Authorises client JWT tokens with `verifyAuth(req)` and verifies admin permissions via `verifyAdmin(req)` against designated admin emails and Firestore profile roles.

2. **`api/utils/orderHelper.js`**:
   - **Atomic Database Transaction**: Confirms order status to `'confirmed'`, records the Razorpay payment ID, and decrements product inventory count in Firestore.
   - **Rich Telegram Alerts**: Formats itemized order breakdowns tailored for jewellery (metal purity, ring/bracelet size, custom engraving, luxury gift box, customer address, payment details) and attaches product photos.
   - **Web Push Notifications**: Dispatches OS Lock Screen Web Push notifications to registered admin devices.
   - **Customer SMS Alerts**: Proxies transactional order confirmation SMS via Fast2SMS.

3. **`api/create-order.js`**:
   - Computes server-authoritative cart pricing, coupon discounts, gift box fees (+₹99), and free shipping threshold (₹499).
   - Generates official Razorpay orders with paise conversion.
   - Records pending orders in Firestore to prevent data loss.
   - Includes simulated dev fallback when Razorpay credentials are unset.

4. **`api/verify-payment.js`**:
   - Cryptographic HMAC-SHA256 signature verification.
   - Automatically executes `confirmOrder()` transaction upon successful verification.

5. **`api/razorpay-webhook.js`**:
   - Asynchronous webhook listener for `payment.captured` events with signature verification and idempotency handling.

6. **`api/notify-telegram.js`**:
   - Proxies Telegram bot notifications securely so bot tokens and chat IDs are never exposed to browser clients. Supports multi-photo captions and Markdown formatting.

7. **`api/dashboard-stats.js`**:
   - Computes store analytics on the server using lightweight native Firestore count operations (`orderCount`, `productCount`, `lowStockProducts`, `pendingOrders`, and `revenue`).

8. **`api/upload-image.js`**:
   - Server-side Cloudinary upload endpoint with a 15MB payload limit, bypassing client ad-blockers (such as Brave Shields and uBlock Origin).

9. **`api/save-push-subscription.js` & `api/send-order-push.js`**:
   - Manages VAPID Web Push subscriptions in Firestore (`admin_push_subscriptions` collection) and broadcasts notifications to admins.

10. **`api/send-sms.js`**:
    - Fast2SMS integration endpoint for customer delivery alerts.

---

### B. Admin Portal Modules (`/src/pages/Admin`)
1. **`Admin/Carousel.jsx` (`/admin/carousel`)**:
   - Live manager for hero sliders and desktop/mobile promotional banners with direct Cloudinary upload, priority ordering, and active toggles.
2. **`Admin/Categories.jsx` (`/admin/categories`)**:
   - Category organizer for jewellery collections (Rings, Necklaces, Earrings, Bracelets, Pendants, Mangalsutras, Gold Coins).
3. **`Admin/Customers.jsx` (`/admin/customers`)**:
   - Customer CRM displaying lifetime customer profiles, contact info, order histories, and user blocking/unblocking controls.
4. **`Admin/Offers.jsx` (`/admin/offers`)**:
   - Visual editor for promotional offer cards, gradient presets, coupon codes, and banner graphics.
5. **`AdminSidebar.jsx`**:
   - Updated navigation integrating all administrative tools.

---

### C. Frontend Utilities & Components (`/src/lib` & `/src/components`)
1. **`src/lib/cloudinary.js`**:
   - In-browser HTML5 canvas WebP compression (reducing images by 70-85% before upload).
   - Real-time XHR upload progress reporting.
   - Automatic fallback to `/api/upload-image` if direct Cloudinary upload is blocked by ad-blockers.
   - CDN responsive srcset and auto-format URL builders.
2. **`src/lib/adminAlertManager.js` & `AdminOrderAlertBanner.jsx`**:
   - 3-tone melodic audio chime (587Hz -> 740Hz -> 880Hz) and mobile vibration for incoming orders.
   - Glowing banner at the top of the admin interface until dismissed.
3. **`src/lib/recommendations.js`**:
   - Intelligent jewellery recommendation engine matching metal purity (18K/22K), category, price brackets, and keyword tokens with deterministic affinity jitter.
4. **`src/components/ui/ProductImageZoom.jsx` & `AmazonImageModal.jsx`**:
   - Amazon-style hover zoom lens with high-magnification flyout.
   - Fullscreen modal inspection for inspecting fine jewellery craftsmanship.
5. **`public/sw.js`**:
   - Service worker for receiving background push events, vibrations, and notification clicks.

---

### D. Production Deployment & Security
1. **`firestore.rules`**:
   - Production Role-Based Access Control (RBAC):
     - Products, categories, carousel, offers: Public read; Manager/Admin write.
     - Orders: Authenticated or guest creation; customer reads own; staff/admin read all.
     - Admin logs & push subscriptions: Staff/admin protected.
2. **`storage.rules`**:
   - Restricts Firebase Storage writes to server/Cloudinary pipelines.
3. **`vercel.json`**:
   - Enterprise Content-Security-Policy (CSP) headers, HSTS, frame protection, and SPA rewrites.

---

## 2. What Is Remaining (Action Items & Environment Keys)

> **Note on `.env`**: Per your instruction, your `.env` file was **not modified**. When you are ready to enable external live services, configure the following keys in your environment (or in Vercel project settings):

### A. Payment Gateway (Razorpay)
- `RAZORPAY_KEY_ID`: Your live Razorpay Key ID (`rzp_live_...`).
- `RAZORPAY_KEY_SECRET`: Your live Razorpay Key Secret.
- `RAZORPAY_WEBHOOK_SECRET` *(Optional)*: If configuring Razorpay webhooks in the Razorpay Dashboard.

### B. Telegram Order Alerts
To receive instant order notifications on your phone with itemized breakdowns and photos:
1. Create a bot using [@BotFather](https://t.me/BotFather) on Telegram and copy the token.
2. Obtain your chat ID using [@userinfobot](https://t.me/userinfobot) or add your bot to an Admin Telegram group.
3. Add to environment:
   - `TELEGRAM_BOT_TOKEN=...`
   - `TELEGRAM_CHAT_ID=...`

### C. Cloudinary Media Asset Management
To enable image uploads in the Admin portal for products, banners, and categories:
1. Create a free account at [Cloudinary](https://cloudinary.com).
2. Create an unsigned upload preset (e.g. `delight_preset`) in **Settings → Upload → Upload Presets**.
3. Add to environment:
   - `VITE_CLOUDINARY_CLOUD_NAME=...`
   - `VITE_CLOUDINARY_UPLOAD_PRESET=...`

### D. Web Push Notifications (VAPID)
To enable mobile lock screen push notifications on Admin devices:
1. Generate a VAPID keypair by running `npx web-push generate-vapid-keys`.
2. Add to environment:
   - `VITE_VAPID_PUBLIC_KEY=...`
   - `VAPID_PRIVATE_KEY=...`
   - `VAPID_SUBJECT=mailto:admin@delightjewellery.com`

### E. Fast2SMS Notifications *(Optional)*
For customer order confirmation SMS messages:
- `FAST2SMS_API_KEY=...`
- `FAST2SMS_SENDER_ID=FSTSMS`

---

## 3. Verification & Build Status
- **Vite Production Build**: Verified and passed cleanly (`npm run build`).
- **Dependencies**: Added `web-push` for serverless push notifications.
- **Eyewear to Jewellery Adaptation**: Optical lens powers, prescription uploads, and frame-specific rules from `chashmalay.in` were converted into jewellery-specific attributes (hallmark certification, karat purity, ring sizing, luxury velvet gift boxes, and custom engraving).

