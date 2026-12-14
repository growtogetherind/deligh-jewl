import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { 
  initializeFirestore, collection, query, where, getDocs, doc, getDoc, 
  setDoc, updateDoc, deleteDoc, addDoc, orderBy, serverTimestamp, 
  increment, runTransaction, onSnapshot, limit, writeBatch 
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyB-SoRXempFrLWXJ-ejVaChrJqjn1r6wZ0",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "delightjewellery-bc1e6.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "delightjewellery-bc1e6",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "delightjewellery-bc1e6.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "362025085956",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:362025085956:web:9971c064f0ddd2afb55951"
};

let app;
let auth;
let db;
let analytics = null;

export const isFirebaseConfigured = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY && 
  import.meta.env.VITE_FIREBASE_API_KEY.trim() !== '' &&
  !import.meta.env.VITE_FIREBASE_API_KEY.includes('DummyKey')
);

export const withTimeout = (promise, ms = 2500) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Firebase query timeout')), ms))
  ]);
};

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = initializeFirestore(app, {
    ignoreUndefinedProperties: true
  }, 'default');
  if (typeof window !== 'undefined' && isFirebaseConfigured) {
    try { analytics = getAnalytics(app); } catch (e) { /* analytics optional */ }
  }
} catch (e) {
  console.warn("Firebase initialization warning (using local mode):", e);
}

export { app, auth, db, analytics };

// ================= ADMIN AUDIT LOGS =================
export const writeAdminLog = async (action, targetId, metadata = {}, previousValue = null, newValue = null) => {
  try {
    if (!db) return;
    const user = auth?.currentUser;
    await addDoc(collection(db, 'admin_logs'), {
      action,
      targetId: targetId || null,
      metadata: metadata || {},
      previousValue: previousValue || null,
      newValue: newValue || null,
      adminUid: user ? user.uid : 'system',
      adminEmail: user?.email || 'system@delightjewellery.com',
      timestamp: serverTimestamp()
    });
  } catch (err) {
    console.warn("writeAdminLog failed:", err);
  }
};

// ================= PRODUCT NORMALIZER =================
export const normalizeProduct = (p = {}) => {
  return {
    id: p.id || '',
    name: p.name || p.title || 'Exquisite Jewellery',
    price: Number(p.price || p.variant_price || 0),
    compare_at_price: Number(p.compare_at_price || p.variant_compare_at_price || 0),
    category: p.category || 'Necklaces',
    sub_category: p.sub_category || '',
    material: p.material || '316L Surgical Stainless Steel',
    plating: p.plating || 'Anti-Tarnish Luxe Gold Polish',
    stones: p.stones || 'None',
    anti_tarnish: p.anti_tarnish !== false,
    waterproof: p.waterproof !== false,
    hypoallergenic: p.hypoallergenic !== false,
    warranty: p.warranty || 'Lifetime Anti-Tarnish Guarantee',
    ring_sizes: p.ring_sizes || ['12', '14', '16', '18'],
    bangle_sizes: p.bangle_sizes || ['2.4', '2.6', '2.8'],
    images: Array.isArray(p.images) && p.images.length > 0 ? p.images : [
      p.image || p.frame_image || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80'
    ],
    image: p.image || (Array.isArray(p.images) ? p.images[0] : 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80'),
    description: p.description || p.body_html || 'Luxurious anti-tarnish artificial jewellery designed for everyday elegance.',
    stock_quantity: Number(p.stock_quantity ?? 50),
    is_featured: Boolean(p.is_featured),
    is_new: Boolean(p.is_new),
    is_bestseller: Boolean(p.is_bestseller ?? true),
    tags: Array.isArray(p.tags) ? p.tags : (typeof p.tags === 'string' ? p.tags.split(',').map(t => t.trim()) : []),
    attributes: Array.isArray(p.attributes) 
      ? p.attributes 
      : (p.attributes && typeof p.attributes === 'object' 
          ? Object.entries(p.attributes).map(([name, value]) => ({ name, value: String(value) })) 
          : []),
    hsn_code: '7117',
    gst_rate: 0.03 // 3% GST on Imitation Jewellery
  };
};

// ================= DEFAULT JEWELLERY CATALOG =================
// Production: Empty catalog awaiting live Firestore products
export const DEFAULT_JEWELLERY_PRODUCTS = [];

// ================= PRODUCT QUERIES =================
export const getProducts = async ({ category, priceMin, priceMax, isFeatured, isNew, sortBy = 'created_at' } = {}) => {
  if (!isFirebaseConfigured || !db) {
    return [];
  }
  try {
    const colRef = collection(db, 'products');
    const q = query(colRef);
    const snap = await withTimeout(getDocs(q), 2500);
    if (!snap || snap.empty) {
      return [];
    }
    let items = snap.docs.map(doc => normalizeProduct({ id: doc.id, ...doc.data() }));
    if (category && category !== 'all') {
      items = items.filter(i => (i.category || '').toLowerCase() === category.toLowerCase());
    }
    if (priceMin) items = items.filter(i => i.price >= priceMin);
    if (priceMax) items = items.filter(i => i.price <= priceMax);
    if (isFeatured) items = items.filter(i => i.is_featured);
    if (isNew) items = items.filter(i => i.is_new);
    return items;
  } catch (err) {
    console.warn("getProducts query warning (returning clean list):", err?.message || err);
    return [];
  }
};

export const getProductById = async (id) => {
  if (!isFirebaseConfigured || !db || !id) return null;
  try {
    const docRef = doc(db, 'products', id);
    const snap = await withTimeout(getDoc(docRef), 2500);
    if (snap && snap.exists()) {
      return normalizeProduct({ id: snap.id, ...snap.data() });
    }
  } catch (e) {
    console.warn("getProductById warning:", e?.message || e);
  }
  return null;
};

export const saveProduct = async (productData, id = null) => {
  if (!db) return id || 'prod_' + Date.now();
  if (id) {
    await updateDoc(doc(db, 'products', id), {
      ...productData,
      updated_at: serverTimestamp()
    });
    return id;
  } else {
    const res = await addDoc(collection(db, 'products'), {
      ...productData,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    });
    return res.id;
  }
};

export const saveBulkProducts = async (productsArray = []) => {
  if (!Array.isArray(productsArray) || productsArray.length === 0) return [];
  if (!db) {
    return productsArray.map((_, i) => 'prod_mock_' + (Date.now() + i));
  }
  
  // Split into chunks of 450 to respect Firestore's 500 max writes per batch
  const chunkSize = 450;
  const createdIds = [];

  for (let i = 0; i < productsArray.length; i += chunkSize) {
    const chunk = productsArray.slice(i, i + chunkSize);
    const batch = writeBatch(db);

    for (const item of chunk) {
      const docRef = doc(collection(db, 'products'));
      createdIds.push(docRef.id);
      batch.set(docRef, {
        ...normalizeProduct(item),
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      });
    }

    await batch.commit();
  }

  return createdIds;
};

export const deleteProduct = async (id) => {
  if (!db) return;
  await deleteDoc(doc(db, 'products', id));
};

export const subscribeProducts = (callback, onError) => {
  if (!db) {
    callback([]);
    return () => {};
  }
  try {
    const colRef = collection(db, 'products');
    return onSnapshot(colRef, (snap) => {
      const items = snap.docs.map(doc => normalizeProduct({ id: doc.id, ...doc.data() }));
      callback(items);
    }, (err) => {
      console.warn("subscribeProducts snapshot error:", err);
      if (onError) onError(err);
      else callback([]);
    });
  } catch (err) {
    callback([]);
    return () => {};
  }
};

// ================= CART FIREBASE SYNC =================
export const getCartItems = async (userId) => {
  if (!db || !userId) return [];
  try {
    const snap = await getDocs(collection(db, `users/${userId}/cart`));
    return snap.docs.map(d => ({ firebaseId: d.id, ...d.data() }));
  } catch (e) {
    return [];
  }
};

export const upsertCartItem = async (userId, item) => {
  if (!db || !userId) return;
  const docId = item.cartVariantKey || item.id;
  await setDoc(doc(db, `users/${userId}/cart`, docId), {
    ...item,
    updated_at: serverTimestamp()
  }, { merge: true });
};

export const removeCartItem = async (userId, itemId) => {
  if (!db || !userId) return;
  await deleteDoc(doc(db, `users/${userId}/cart`, itemId));
};

export const emptyCart = async (userId) => {
  if (!db || !userId) return;
  const snap = await getDocs(collection(db, `users/${userId}/cart`));
  const batch = runTransaction(db, async (tx) => {
    snap.docs.forEach(d => tx.delete(d.ref));
  });
  await batch;
};

// ================= COUPONS =================
export const validateCoupon = async (code, cartTotal) => {
  const cleanCode = (code || '').toUpperCase().trim();
  if (!cleanCode) return { valid: false, error: 'Enter a valid coupon code' };

  // Check Firestore for live coupons
  if (db) {
    try {
      const q = query(collection(db, 'coupons'), where('code', '==', cleanCode), where('is_active', '==', true), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const c = snap.docs[0].data();
        if (cartTotal < (c.min_purchase || 0)) {
          return { valid: false, error: `Minimum order value of ₹${c.min_purchase} required` };
        }
        let discount = 0;
        if (c.discount_percentage) {
          discount = Math.round(cartTotal * (c.discount_percentage / 100));
          if (c.max_discount) discount = Math.min(discount, c.max_discount);
        } else if (c.discount_amount) {
          discount = c.discount_amount;
        }
        return {
          valid: true,
          code: cleanCode,
          discountAmount: discount,
          message: c.message || 'Coupon code applied successfully!'
        };
      }
    } catch (e) {
      console.warn("Coupon check error:", e);
    }
  }

  return { valid: false, error: 'Invalid or expired coupon code' };
};

// ================= USER PROFILES & ADDRESSES =================
export const getProfile = async (userId) => {
  if (!db || !userId) return null;
  const docRef = doc(db, 'profiles', userId);
  const snap = await getDoc(docRef);
  return snap.exists() ? snap.data() : null;
};

export const updateProfile = async (userId, updates) => {
  if (!db || !userId) return;
  await setDoc(doc(db, 'profiles', userId), {
    ...updates,
    updated_at: serverTimestamp()
  }, { merge: true });
};

// ================= ORDERS =================
export const getUserOrders = async (userId) => {
  if (!db || !userId) return [];
  try {
    const q = query(collection(db, 'orders'), where('user_id', '==', userId), orderBy('created_at', 'desc'));
    const snap = await withTimeout(getDocs(q), 2500);
    return snap ? snap.docs.map(d => ({ id: d.id, ...d.data() })) : [];
  } catch (e) {
    return [];
  }
};

export const getOrderById = async (orderId) => {
  if (!db || !orderId) return null;
  try {
    const snap = await withTimeout(getDoc(doc(db, 'orders', orderId)), 2500);
    return snap && snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (e) {
    return null;
  }
};

export const getAllOrders = async () => {
  if (!db) return [];
  try {
    const q = query(collection(db, 'orders'), orderBy('created_at', 'desc'), limit(100));
    const snap = await withTimeout(getDocs(q), 2500);
    return snap ? snap.docs.map(d => ({ id: d.id, ...d.data() })) : [];
  } catch (e) {
    return [];
  }
};

export const updateOrderStatus = async (orderId, status) => {
  if (!db) return;
  await updateDoc(doc(db, 'orders', orderId), {
    status,
    updated_at: serverTimestamp()
  });
};

// ================= STORE SETTINGS =================
export const subscribeSettings = (callback) => {
  if (!db) {
    callback({
      store_name: "Delight Jewellery",
      phone: "+91 98765 43210",
      email: "care@delightjewellery.com",
      maintenance_mode: false,
      free_shipping_threshold: 499,
      cod_enabled: true,
      instant_upi_discount: 50
    });
    return () => {};
  }
  const unsub = onSnapshot(doc(db, 'settings', 'general'), (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data());
    } else {
      callback({
        store_name: "Delight Jewellery",
        maintenance_mode: false,
        free_shipping_threshold: 499,
        cod_enabled: true
      });
    }
  }, (err) => {
    callback({ store_name: "Delight Jewellery", maintenance_mode: false });
  });
  return unsub;
};

// ================= EXTENDED ORDER & ANALYTICS HELPERS =================
export const subscribeAllOrders = (onData, onError) => {
  if (!db) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'orders'), orderBy('created_at', 'desc'), limit(150));
  return onSnapshot(q, (snap) => {
    const orders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    onData(orders);
  }, onError);
};

export const subscribeRecentOrders = (onData, onError) => {
  if (!db) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'orders'), orderBy('created_at', 'desc'), limit(10));
  return onSnapshot(q, (snap) => {
    const orders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    onData(orders);
  }, onError);
};

export const deleteOrder = async (orderId) => {
  if (!db) return;
  await deleteDoc(doc(db, 'orders', orderId));
  await writeAdminLog('order_deleted', orderId);
};

export const addOrderNote = async (orderId, note) => {
  if (!db) return;
  const noteObj = {
    text: note,
    created_at: new Date().toISOString(),
    author: auth?.currentUser?.email || 'Admin'
  };
  const orderRef = doc(db, 'orders', orderId);
  const snap = await getDoc(orderRef);
  if (snap.exists()) {
    const existingNotes = snap.data().admin_notes || [];
    await updateDoc(orderRef, {
      admin_notes: [noteObj, ...existingNotes]
    });
  }
};

export const getDashboardStats = async () => {
  try {
    const token = auth?.currentUser ? await auth.currentUser.getIdToken() : '';
    const res = await fetch('/api/dashboard-stats', {
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn("Serverless dashboard-stats fetch failed, calculating locally:", e);
  }

  // Local calculation with timeout guard
  if (!db) return { orderCount: 0, profileCount: 0, productCount: 0, lowStockProducts: 0, pendingOrders: 0, revenue: 0 };
  try {
    const [ordersSnap, productsSnap] = await Promise.all([
      withTimeout(getDocs(collection(db, 'orders')), 2500),
      withTimeout(getDocs(collection(db, 'products')), 2500)
    ]);
    let rev = 0;
    let pending = 0;
    if (ordersSnap) {
      ordersSnap.forEach(d => {
        const data = d.data();
        rev += Number(data.total_amount || 0);
        if (['pending', 'confirmed'].includes(data.status)) pending++;
      });
    }
    let lowStock = 0;
    if (productsSnap) {
      productsSnap.forEach(d => {
        if (Number(d.data().stock_quantity || 0) <= 5) lowStock++;
      });
    }

    return {
      orderCount: ordersSnap ? ordersSnap.size : 0,
      profileCount: 0,
      productCount: productsSnap ? productsSnap.size : 0,
      lowStockProducts: lowStock,
      pendingOrders: pending,
      revenue: rev
    };
  } catch (err) {
    return { orderCount: 0, profileCount: 0, productCount: 0, lowStockProducts: 0, pendingOrders: 0, revenue: 0 };
  }
};

// ================= HERO CAROUSEL BANNERS =================
export const getCarouselItems = async () => {
  if (!db) return { data: [] };
  try {
    const q = query(collection(db, 'carousel'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    return { data: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    return { data: [], error: err.message };
  }
};

export const subscribeCarouselItems = (onData, onError) => {
  if (!db) {
    if (typeof onData === 'function') onData([]);
    return () => {};
  }
  try {
    const q = query(collection(db, 'carousel'), orderBy('order', 'asc'));
    return onSnapshot(q, (snap) => {
      if (typeof onData === 'function') {
        onData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    }, (err) => {
      console.warn("Carousel snapshot warning:", err);
      if (typeof onError === 'function') onError(err);
      else if (typeof onData === 'function') onData([]);
    });
  } catch (err) {
    console.warn("Carousel query error:", err);
    if (typeof onError === 'function') onError(err);
    else if (typeof onData === 'function') onData([]);
    return () => {};
  }
};

export const saveCarouselItem = async (item, id = null) => {
  if (!db) return { error: "Database not connected" };
  try {
    if (id) {
      await updateDoc(doc(db, 'carousel', id), { ...item, updated_at: serverTimestamp() });
      await writeAdminLog('carousel_updated', id, { title: item.title });
    } else {
      const docRef = await addDoc(collection(db, 'carousel'), { ...item, created_at: serverTimestamp() });
      await writeAdminLog('carousel_created', docRef.id, { title: item.title });
    }
    return { error: null };
  } catch (err) {
    return { error: err.message };
  }
};

export const deleteCarouselItem = async (id) => {
  if (!db) return { error: "Database not connected" };
  try {
    await deleteDoc(doc(db, 'carousel', id));
    await writeAdminLog('carousel_deleted', id);
    return { error: null };
  } catch (err) {
    return { error: err.message };
  }
};

// ================= CATEGORIES MANAGEMENT =================
export const getCategories = async () => {
  if (!db) return { data: [] };
  try {
    const q = query(collection(db, 'categories'), orderBy('sort_order', 'asc'));
    const snap = await getDocs(q);
    return { data: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    return { data: [], error: err.message };
  }
};

export const subscribeCategories = (onData, onError) => {
  if (!db) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'categories'), orderBy('sort_order', 'asc'));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, onError);
};

export const saveCategory = async (cat, id = null) => {
  if (!db) return { error: "Database not connected" };
  try {
    if (id) {
      await updateDoc(doc(db, 'categories', id), { ...cat, updated_at: serverTimestamp() });
      await writeAdminLog('category_updated', id, { name: cat.name });
    } else {
      const docRef = await addDoc(collection(db, 'categories'), { ...cat, created_at: serverTimestamp() });
      await writeAdminLog('category_created', docRef.id, { name: cat.name });
    }
    return { error: null };
  } catch (err) {
    return { error: err.message };
  }
};

export const deleteCategory = async (id) => {
  if (!db) return { error: "Database not connected" };
  try {
    await deleteDoc(doc(db, 'categories', id));
    await writeAdminLog('category_deleted', id);
    return { error: null };
  } catch (err) {
    return { error: err.message };
  }
};

// ================= OFFERS & PROMOS =================
export const getOffers = async () => {
  if (!db) return { data: [] };
  try {
    const snap = await getDocs(collection(db, 'offers'));
    return { data: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (err) {
    return { data: [], error: err.message };
  }
};

export const subscribeOffers = (onData, onError) => {
  if (!db) {
    onData([]);
    return () => {};
  }
  return onSnapshot(collection(db, 'offers'), (snap) => {
    onData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, onError);
};

export const saveOffer = async (offer, id = null) => {
  if (!db) return { error: "Database not connected" };
  try {
    if (id) {
      await updateDoc(doc(db, 'offers', id), { ...offer, updated_at: serverTimestamp() });
      await writeAdminLog('offer_updated', id, { title: offer.title });
    } else {
      const docRef = await addDoc(collection(db, 'offers'), { ...offer, created_at: serverTimestamp() });
      await writeAdminLog('offer_created', docRef.id, { title: offer.title });
    }
    return { error: null };
  } catch (err) {
    return { error: err.message };
  }
};

export const deleteOffer = async (id) => {
  if (!db) return { error: "Database not connected" };
  try {
    await deleteDoc(doc(db, 'offers', id));
    await writeAdminLog('offer_deleted', id);
    return { error: null };
  } catch (err) {
    return { error: err.message };
  }
};

// ================= CUSTOMERS & PROFILES CRM =================
export const subscribeAllProfiles = (onData, onError) => {
  if (!db) {
    onData([]);
    return () => {};
  }
  return onSnapshot(collection(db, 'profiles'), (snap) => {
    onData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, onError);
};

export const toggleUserBlock = async (userId, isBlocked) => {
  if (!db) return;
  await updateDoc(doc(db, 'profiles', userId), {
    is_blocked: isBlocked,
    updated_at: serverTimestamp()
  });
  await writeAdminLog('user_block_toggled', userId, { is_blocked: isBlocked });
};

// ================= REVIEWS & RATINGS =================
export const getReviews = async () => {
  if (!db) return [];
  const q = query(collection(db, 'reviews'), orderBy('created_at', 'desc'), limit(100));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const subscribeReviews = (onData, onError) => {
  if (!db) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'reviews'), orderBy('created_at', 'desc'), limit(100));
  return onSnapshot(q, (snap) => {
    onData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, onError);
};

export const updateReviewStatus = async (reviewId, status) => {
  if (!db) return;
  await updateDoc(doc(db, 'reviews', reviewId), {
    status,
    updated_at: serverTimestamp()
  });
};

export const deleteReview = async (reviewId) => {
  if (!db) return;
  await deleteDoc(doc(db, 'reviews', reviewId));
};

// ================= COUPONS MANAGEMENT =================
export const getCoupons = async () => {
  if (!db) return [];
  const snap = await getDocs(collection(db, 'coupons'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const subscribeCoupons = (onData, onError) => {
  if (!db) {
    onData([]);
    return () => {};
  }
  return onSnapshot(collection(db, 'coupons'), (snap) => {
    onData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }, onError);
};

export const saveCoupon = async (coupon, id = null) => {
  if (!db) return;
  if (id) {
    await updateDoc(doc(db, 'coupons', id), { ...coupon, updated_at: serverTimestamp() });
  } else {
    await addDoc(collection(db, 'coupons'), { ...coupon, created_at: serverTimestamp() });
  }
};

export const deleteCoupon = async (id) => {
  if (!db) return;
  await deleteDoc(doc(db, 'coupons', id));
};

// ================= NOTIFICATIONS DISPATCH =================
export const sendTelegramNotification = async (message, options = {}) => {
  try {
    const user = auth?.currentUser;
    const token = user ? await user.getIdToken() : '';
    await fetch('/api/notify-telegram', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ message, ...options })
    });
  } catch (err) {
    console.warn("Telegram notification send error:", err);
  }
};

export const sendOrderConfirmationSMS = async (phoneNumber, customerName, orderId, amount) => {
  try {
    const user = auth?.currentUser;
    const token = user ? await user.getIdToken() : '';
    await fetch('/api/send-sms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ phoneNumber, customerName, orderId, amount })
    });
  } catch (err) {
    console.warn("SMS send error:", err);
  }
};
