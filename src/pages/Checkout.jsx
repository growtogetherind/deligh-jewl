// src/pages/Checkout.jsx
// Delight Jewellery — Streamlined Luxury Checkout Experience with Razorpay & Address Management

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShieldCheck, CreditCard, Banknote, Sparkles, Truck, 
  ArrowRight, CheckCircle2, Lock, Gift, ChevronRight, PhoneCall,
  QrCode, Building2, Calendar, Radio, Check
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../lib/utils';
import { db, sendTelegramNotification } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';

// Dynamically load Razorpay checkout script
const loadRazorpay = () => new Promise((resolve) => {
  if (typeof window !== 'undefined' && window.Razorpay) {
    resolve(true);
    return;
  }
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

export default function Checkout() {
  const { cart, subtotal, discount, clearCart } = useCart();
  const { user, profile, updateCustomerProfile } = useAuth();
  const navigate = useNavigate();

  // Payment Method: 'razorpay' | 'cod'
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [selectedAddressId, setSelectedAddressId] = useState('addr_saved');
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sameBilling, setSameBilling] = useState(true);

  const [address, setAddress] = useState({
    name: profile?.address?.name || profile?.full_name || user?.displayName || '',
    phone: profile?.address?.phone || profile?.phone || '',
    email: user?.email || '',
    line1: profile?.address?.line1 || '',
    line2: profile?.address?.line2 || '',
    city: profile?.address?.city || '',
    state: profile?.address?.state || '',
    pincode: profile?.address?.pincode || ''
  });

  // Pre-load Razorpay script on mount
  useEffect(() => {
    loadRazorpay();
  }, []);

  // Sync profile data once loaded
  useEffect(() => {
    if (profile?.address) {
      setAddress({
        name: profile.address.name || profile.full_name || user?.displayName || '',
        phone: profile.address.phone || profile.phone || '',
        email: user?.email || '',
        line1: profile.address.line1 || '',
        line2: profile.address.line2 || '',
        city: profile.address.city || '',
        state: profile.address.state || '',
        pincode: profile.address.pincode || ''
      });
    } else if (profile) {
      setAddress(prev => ({
        ...prev,
        name: prev.name || profile.full_name || user?.displayName || '',
        phone: prev.phone || profile.phone || '',
        email: prev.email || user?.email || ''
      }));
    }
  }, [profile, user]);

  // Real-time Postal Pincode Auto-Lookup (India Post API)
  useEffect(() => {
    const fetchPincode = async () => {
      const cleanPin = (address.pincode || '').replace(/\D/g, '');
      if (cleanPin.length === 6) {
        try {
          const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`);
          const data = await res.json();
          if (data && data[0] && data[0].Status === 'Success' && data[0].PostOffice?.length > 0) {
            const { District, State } = data[0].PostOffice[0];
            setAddress(prev => ({
              ...prev,
              city: District,
              state: State
            }));
            toast.success(`Postal match: ${District}, ${State}`);
          }
        } catch {
          // ignore lookup errors
        }
      }
    };
    fetchPincode();
  }, [address.pincode]);

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  // Final Total calculation (Shipping is 100% Free & Insured Pan-India)
  const calculatedTotal = Math.max(0, subtotal - (discount.amount || 0));

  const handleInputChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!address.name?.trim() || !address.phone?.trim() || !address.line1?.trim() || !address.city?.trim() || !address.pincode?.trim()) {
      toast.error('Please enter all required shipping address fields.');
      return;
    }

    if (!/^\d{10}$/.test(address.phone.replace(/\D/g, '').slice(-10))) {
      toast.error('Please enter a valid 10-digit phone number.');
      return;
    }

    if (!/^\d{6}$/.test(address.pincode.trim())) {
      toast.error('Please enter a valid 6-digit Indian pincode.');
      return;
    }

    setLoading(true);

    try {
      // Auto-save address to user profile for future checkouts
      if (user && updateCustomerProfile) {
        updateCustomerProfile({
          full_name: address.name,
          phone: address.phone,
          address: {
            name: address.name,
            phone: address.phone,
            line1: address.line1,
            line2: address.line2 || '',
            city: address.city,
            state: address.state,
            pincode: address.pincode
          }
        }).catch(() => {});
      }

      const orderData = {
        user_id: user?.uid || 'guest_' + Date.now(),
        customer_name: address.name,
        customer_phone: address.phone,
        customer_email: address.email || '',
        shipping_address: address,
        payment_method: paymentMethod,
        total_amount: calculatedTotal,
        subtotal_amount: subtotal,
        discount_amount: discount.amount || 0,
        coupon_code: discount.code || null,
        shipping_fee: 0,
        gst_rate: 0.03,
        hsn_code: '7117',
        status: paymentMethod === 'cod' ? 'confirmed_cod' : 'confirmed_prepaid',
        created_at: new Date(),
        order_items: cart.map(item => ({
          product_id: item.id,
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
          selectedSize: item.selectedSize || 'Standard',
          selectedFinish: item.selectedFinish || '18K Gold PVD',
          hasGiftBox: Boolean(item.hasGiftBox),
          cartVariantKey: item.cartVariantKey || item.id
        }))
      };

      // Handle Razorpay Online Payment
      if (paymentMethod === 'razorpay') {
        const isLoaded = await loadRazorpay();
        const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID || import.meta.env.VITE_RAZORPAY_KEY;

        if (isLoaded && razorpayKey) {
          const options = {
            key: razorpayKey,
            amount: Math.round(calculatedTotal * 100),
            currency: 'INR',
            name: 'Delight Jewellery',
            description: `Acquisition of ${cart.length} item(s)`,
            image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=200&q=80',
            prefill: {
              name: address.name,
              email: address.email || '',
              contact: address.phone
            },
            theme: {
              color: '#C2A370' // Champagne Gold
            },
            handler: async function (response) {
              orderData.razorpay_payment_id = response.razorpay_payment_id;
              orderData.razorpay_order_id = response.razorpay_order_id || null;
              orderData.razorpay_signature = response.razorpay_signature || null;
              
              // Verify on backend
              try {
                await fetch('/api/verify-payment', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature
                  })
                });
              } catch (vErr) {
                console.warn("Payment verification notice:", vErr);
              }

              const docRef = await addDoc(collection(db, 'orders'), {
                ...orderData,
                created_at: serverTimestamp()
              });

              try {
                await sendTelegramNotification(
                  `✨ *New Prepaid Order Placed — Delight Jewellery!*\n\n*Customer:* ${address.name}\n*Phone:* ${address.phone}\n*Amount:* ₹${Number(calculatedTotal).toLocaleString('en-IN')}\n*Method:* RAZORPAY\n*Payment ID:* ${response.razorpay_payment_id}\n*Order ID:* #${docRef.id.slice(0, 8).toUpperCase()}`
                );
              } catch (tErr) {
                console.warn("Telegram dispatch notice:", tErr);
              }

              clearCart();
              toast.success('Payment successful! Your order has been placed.');
              navigate(`/order-success/${docRef.id}`, { state: { order: { id: docRef.id, ...orderData } } });
            },
            modal: {
              ondismiss: function() {
                setLoading(false);
                toast.error('Payment cancelled');
              }
            }
          };

          const rzp = new window.Razorpay(options);
          rzp.on('payment.failed', function (resp) {
            setLoading(false);
            toast.error(resp.error?.description || 'Payment failed. Please try again.');
          });
          rzp.open();
          return;
        } else if (!razorpayKey) {
          // Fallback notice when key is not configured in .env yet
          toast('Razorpay key not yet detected in .env. Registering order in test mode...', { icon: 'ℹ️' });
        }
      }

      // Direct Order placement (Cash on Delivery or dev fallback)
      const docRef = await addDoc(collection(db, 'orders'), {
        ...orderData,
        created_at: serverTimestamp()
      });

      // Send Instant Telegram Notification
      try {
        await sendTelegramNotification(
          `✨ *New Order Placed — Delight Jewellery!*\n\n*Customer:* ${address.name}\n*Phone:* ${address.phone}\n*Amount:* ₹${Number(calculatedTotal).toLocaleString('en-IN')}\n*Method:* ${paymentMethod.toUpperCase()}\n*Order ID:* #${docRef.id.slice(0, 8).toUpperCase()}`
        );
      } catch (tErr) {
        console.warn("Telegram dispatch notice:", tErr);
      }

      clearCart();
      toast.success(paymentMethod === 'cod' ? 'Order confirmed! Pay on delivery.' : 'Order placed successfully!');
      navigate(`/order-success/${docRef.id}`, { state: { order: { id: docRef.id, ...orderData } } });
    } catch (err) {
      console.error('Order creation error:', err);
      toast.error('Error placing order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen text-stone-900 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb & Flow Indicator */}
        <div className="py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-stone-200/80 mb-8">
          <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-stone-500">
            <Link to="/cart" className="hover:text-stone-900 transition-colors">Bag</Link>
            <ChevronRight className="w-3 h-3 text-stone-400" />
            <span className="text-gold-700 font-semibold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-gold-600 inline-block"></span>
              Checkout
            </span>
            <ChevronRight className="w-3 h-3 text-stone-400" />
            <span className="text-stone-400">Confirmation</span>
          </div>
          <div className="flex items-center gap-2 text-stone-500 text-xs">
            <ShieldCheck className="w-4 h-4 text-gold-700" />
            <span>256-Bit SSL Encrypted Checkout</span>
          </div>
        </div>

        {/* Main Grid: Left Flow (65%) + Right Summary Sidebar (35%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Process Flow (8 of 12 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            
            {/* SECTION 1: DELIVERY ADDRESS */}
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200/80 shadow-luxury-sm">
              <div className="flex items-center justify-between pb-4 border-b border-stone-100 mb-6">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-semibold">
                    1
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl text-stone-900 font-bold">
                    Delivery Address
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewAddressForm(!showNewAddressForm)}
                  className="flex items-center gap-1 text-xs uppercase text-gold-700 hover:text-stone-900 transition-colors tracking-widest font-semibold"
                >
                  <span>{showNewAddressForm ? '− Close Form' : '+ Add New Address'}</span>
                </button>
              </div>

              {/* Saved Address Card */}
              {profile?.address ? (
                <div className="mb-6">
                  <div 
                    onClick={() => { setSelectedAddressId('addr_saved'); setShowNewAddressForm(false); }}
                    className={`relative flex flex-col p-5 rounded-2xl cursor-pointer transition-all border ${
                      selectedAddressId === 'addr_saved' && !showNewAddressForm
                        ? 'bg-gold-50/50 border-gold-500 ring-1 ring-gold-500 shadow-sm'
                        : 'bg-white border-stone-200/80 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider bg-gold-100 text-gold-900 font-semibold border border-gold-200">
                        Saved Default Address
                      </span>
                      <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        selectedAddressId === 'addr_saved' && !showNewAddressForm ? 'border-gold-600 bg-gold-500 text-stone-950' : 'border-stone-300'
                      }`}>
                        {selectedAddressId === 'addr_saved' && !showNewAddressForm && <span className="w-1.5 h-1.5 rounded-full bg-stone-950"></span>}
                      </span>
                    </div>
                    <p className="font-serif text-sm font-bold text-stone-900">{address.name}</p>
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                      {address.line1}
                      {address.line2 && <span className="block text-stone-400 font-light">{address.line2}</span>}
                      <span className="block font-medium text-stone-800">{address.city}, {address.state} — <span className="font-mono">{address.pincode}</span></span>
                    </p>
                    <p className="text-xs text-stone-600 mt-2 font-medium">📞 +91 {address.phone}</p>
                  </div>
                </div>
              ) : null}

              {/* Expandable New Address Form */}
              {(showNewAddressForm || !profile?.address) && (
                <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 mb-6 space-y-4">
                  <h3 className="text-xs uppercase tracking-wider font-semibold text-stone-900">
                    {profile?.address ? 'Enter New Delivery Destination' : 'Shipping & Vault Delivery Address'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-[11px] uppercase text-stone-500 tracking-wider mb-1 font-medium">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={address.name}
                        onChange={handleInputChange}
                        placeholder="Recipient's legal name"
                        className="w-full bg-white p-2.5 rounded-xl border border-stone-200/80 focus:outline-none focus:border-gold-500 transition"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-stone-500 tracking-wider mb-1 font-medium">
                        Mobile Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={address.phone}
                        onChange={handleInputChange}
                        placeholder="10-digit mobile number"
                        className="w-full bg-white p-2.5 rounded-xl border border-stone-200/80 focus:outline-none focus:border-gold-500 transition font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] uppercase text-stone-500 tracking-wider mb-1 font-medium">
                        Street Address / Flat / Building *
                      </label>
                      <input
                        type="text"
                        name="line1"
                        value={address.line1}
                        onChange={handleInputChange}
                        placeholder="House/Flat number, building name, street"
                        className="w-full bg-white p-2.5 rounded-xl border border-stone-200/80 focus:outline-none focus:border-gold-500 transition"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] uppercase text-stone-500 tracking-wider mb-1 font-medium">
                        Landmark / Area (Optional)
                      </label>
                      <input
                        type="text"
                        name="line2"
                        value={address.line2 || ''}
                        onChange={handleInputChange}
                        placeholder="Near landmark or prominent location"
                        className="w-full bg-white p-2.5 rounded-xl border border-stone-200/80 focus:outline-none focus:border-gold-500 transition"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-stone-500 tracking-wider mb-1 font-medium">
                        PIN Code (6 Digits) *
                      </label>
                      <input
                        type="text"
                        name="pincode"
                        maxLength="6"
                        value={address.pincode}
                        onChange={handleInputChange}
                        placeholder="e.g. 400060"
                        className="w-full bg-white p-2.5 rounded-xl border border-stone-200/80 focus:outline-none focus:border-gold-500 transition font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-stone-500 tracking-wider mb-1 font-medium">
                        City / District *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={address.city}
                        onChange={handleInputChange}
                        placeholder="City"
                        className="w-full bg-white p-2.5 rounded-xl border border-stone-200/80 focus:outline-none focus:border-gold-500 transition"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] uppercase text-stone-500 tracking-wider mb-1 font-medium">
                        State *
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={address.state}
                        onChange={handleInputChange}
                        placeholder="State"
                        className="w-full bg-white p-2.5 rounded-xl border border-stone-200/80 focus:outline-none focus:border-gold-500 transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Free Insured Delivery Assurance Pill */}
              <div className="p-4 rounded-xl bg-gold-50/60 border border-gold-200/60 flex items-center gap-3">
                <Truck className="w-5 h-5 text-gold-700 shrink-0" />
                <div className="text-xs">
                  <span className="font-semibold text-stone-900 block">Complimentary Insured Express Delivery</span>
                  <span className="text-stone-600">Dispatched via secure armored couriers (Bluedart / Delhivery) within 24–48 hours.</span>
                </div>
              </div>

              {/* Same billing checkbox */}
              <div className="mt-4 pt-3 flex items-center gap-2 text-xs text-stone-600">
                <input
                  type="checkbox"
                  id="sameBilling"
                  checked={sameBilling}
                  onChange={(e) => setSameBilling(e.target.checked)}
                  className="rounded text-gold-600 focus:ring-gold-500"
                />
                <label htmlFor="sameBilling" className="cursor-pointer select-none">
                  Billing address same as shipping address
                </label>
              </div>

            </section>

            {/* SECTION 2: PAYMENT METHOD (Integrated with Razorpay) */}
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200/80 shadow-luxury-sm">
              <div className="flex items-center justify-between pb-4 border-b border-stone-100 mb-6">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-semibold">
                    2
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl text-stone-900 font-bold">
                    Payment Method
                  </h2>
                </div>
                <span className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full font-medium">
                  <Lock className="w-3.5 h-3.5 text-gold-700" />
                  Bank-Grade 256-Bit SSL
                </span>
              </div>

              <div className="space-y-4">
                
                {/* 1. RAZORPAY (UPI, Cards, NetBanking, Wallets, EMI) */}
                <div
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`p-5 rounded-2xl cursor-pointer transition-all border ${
                    paymentMethod === 'razorpay'
                      ? 'bg-gold-50/50 border-gold-500 ring-1 ring-gold-500 shadow-sm'
                      : 'bg-white border-stone-200/80 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        paymentMethod === 'razorpay' ? 'border-gold-600 bg-gold-500 text-stone-950' : 'border-stone-300'
                      }`}>
                        {paymentMethod === 'razorpay' && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-serif text-sm sm:text-base font-bold text-stone-900">
                            Razorpay Secure Checkout
                          </h3>
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Instant & Recommended
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                          Pay instantly via Google Pay, PhonePe, Paytm, Any UPI App, Credit / Debit Card (Visa, MasterCard, RuPay), Net Banking, or No-Cost EMI.
                        </p>

                        {/* Payment Supported Badges */}
                        <div className="flex items-center gap-1.5 flex-wrap mt-3">
                          <span className="px-2 py-0.5 rounded bg-white border border-stone-200 text-[10px] font-bold text-stone-700">UPI / QR</span>
                          <span className="px-2 py-0.5 rounded bg-white border border-stone-200 text-[10px] font-semibold text-stone-700">Google Pay</span>
                          <span className="px-2 py-0.5 rounded bg-white border border-stone-200 text-[10px] font-semibold text-stone-700">PhonePe</span>
                          <span className="px-2 py-0.5 rounded bg-white border border-stone-200 text-[10px] font-semibold text-stone-700">Paytm</span>
                          <span className="px-2 py-0.5 rounded bg-white border border-stone-200 text-[10px] font-semibold text-stone-700">Visa / Mastercard / RuPay</span>
                          <span className="px-2 py-0.5 rounded bg-white border border-stone-200 text-[10px] font-semibold text-stone-700">Net Banking</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. CASH ON DELIVERY (COD) */}
                <div
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-5 rounded-2xl cursor-pointer transition-all border ${
                    paymentMethod === 'cod'
                      ? 'bg-gold-50/50 border-gold-500 ring-1 ring-gold-500 shadow-sm'
                      : 'bg-white border-stone-200/80 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        paymentMethod === 'cod' ? 'border-gold-600 bg-gold-500 text-stone-950' : 'border-stone-300'
                      }`}>
                        {paymentMethod === 'cod' && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-sm sm:text-base font-bold text-stone-900">
                            Cash on Delivery (COD)
                          </h3>
                          <span className="text-[10px] font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Pay on Handover
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                          Pay directly to our delivery courier in cash or via handheld UPI QR upon package arrival.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </section>

          </div>

          {/* Right Column: Order Summary Sidebar (4 of 12 cols) */}
          <div className="lg:col-span-4 sticky top-28 space-y-6">
            
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200/80 shadow-luxury-sm space-y-6">
              <h2 className="font-serif text-xl text-stone-900 font-bold pb-2 border-b border-stone-100">
                Order Summary
              </h2>

              {/* Items Mini-list */}
              <div className="space-y-3 max-h-56 overflow-y-auto no-scrollbar pr-1">
                {cart.map((item) => {
                  const key = item.cartVariantKey || item.id;
                  return (
                    <div key={key} className="flex items-center gap-3 text-xs">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-12 h-12 object-cover rounded-xl bg-[#FAF7F2] border border-stone-200/80 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-stone-900 truncate">{item.name}</h4>
                        <span className="text-[11px] text-stone-500">Qty: {item.quantity}</span>
                      </div>
                      <span className="font-serif font-bold text-stone-900 tabular-nums">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Calculation Lines */}
              <div className="space-y-2.5 text-xs text-stone-900 pt-3 border-t border-stone-100">
                <div className="flex justify-between items-center text-stone-600">
                  <span>Gross Item Total</span>
                  <span className="font-semibold text-stone-900 tabular-nums">{formatINR(subtotal)}</span>
                </div>

                {discount.amount > 0 && (
                  <div className="flex justify-between items-center text-emerald-800">
                    <span>Privilege Voucher ({discount.code})</span>
                    <span className="font-semibold tabular-nums">−{formatINR(discount.amount)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center text-stone-600">
                  <span>Shipping & Delivery</span>
                  <span className="font-semibold text-emerald-700 uppercase tracking-wider text-[11px]">
                    FREE (Insured)
                  </span>
                </div>

                <div className="flex justify-between items-center text-stone-600">
                  <span>3% GST (HSN 7117)</span>
                  <span className="text-stone-400 text-[11px]">Included</span>
                </div>
              </div>

              {/* Net Payable Highlight */}
              <div className="bg-[#FAF8F5] p-4 rounded-xl border border-stone-200/80">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-stone-500 font-bold block">
                      Total Payable
                    </span>
                    <span className="text-[10px] text-stone-400">
                      Full Transit Insurance Included
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-serif text-2xl font-bold text-stone-900 tabular-nums">
                      {formatINR(calculatedTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Place Order CTA Button */}
              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full py-4 px-6 bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 transition-all duration-300 text-xs font-semibold uppercase tracking-[0.16em] rounded-xl shadow-luxury hover:shadow-luxury-hover active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>
                      {paymentMethod === 'razorpay'
                        ? `Pay ${formatINR(calculatedTotal)} with Razorpay`
                        : `Confirm COD Order • ${formatINR(calculatedTotal)}`}
                    </span>
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <p className="text-[11px] text-stone-400">
                  By clicking Place Order, you agree to Delight Jewels Haute Atelier terms & conditions.
                </p>
              </div>

            </div>

            {/* Concierge Support Desk */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-luxury-sm text-center space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gold-700 block">
                Atelier Concierge Desk
              </span>
              <p className="text-xs text-stone-500">
                Need customized adjustments or priority delivery?
              </p>
              <a 
                href="tel:+9102255809200"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900 hover:text-gold-700 transition"
              >
                <PhoneCall className="w-3.5 h-3.5 text-gold-600" />
                <span>+91 (022) 5580 9200</span>
              </a>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
