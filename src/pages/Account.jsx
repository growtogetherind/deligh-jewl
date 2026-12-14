// src/pages/Account.jsx
// Customer Account & Atelier Profile dashboard with comprehensive Address Management (chashmalay.in pattern).

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  User, Package, MapPin, LogOut, ShieldCheck, Download, 
  ChevronRight, Plus, Edit2, Check, Phone, Mail, Home, Sparkles 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserOrders } from '../lib/firebase';
import { generateInvoice } from '../lib/invoiceGenerator';
import { formatINR } from '../lib/utils';
import Loader from '../components/ui/Loader';
import toast from 'react-hot-toast';

export default function Account() {
  const { user, profile, logout, isAdmin, updateCustomerProfile } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'addresses' | 'profile'

  // Address edit state
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState({
    name: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: ''
  });
  const [pincodeLoading, setPincodeLoading] = useState(false);

  // Profile edit state
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    phone: ''
  });
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchOrders = async () => {
      try {
        const list = await getUserOrders(user.uid);
        setOrders(list);
      } catch (e) {
        console.error("Error fetching customer orders:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  // Sync profile data into address and profile forms
  useEffect(() => {
    if (profile) {
      setProfileForm({
        full_name: profile.full_name || user?.displayName || '',
        phone: profile.phone || ''
      });

      if (profile.address) {
        setAddressForm({
          name: profile.address.name || profile.full_name || user?.displayName || '',
          phone: profile.address.phone || profile.phone || '',
          line1: profile.address.line1 || '',
          line2: profile.address.line2 || '',
          city: profile.address.city || '',
          state: profile.address.state || '',
          pincode: profile.address.pincode || ''
        });
      } else {
        setAddressForm(prev => ({
          ...prev,
          name: profile.full_name || user?.displayName || '',
          phone: profile.phone || ''
        }));
      }
    }
  }, [profile, user]);

  // Real-time Postal Pincode Auto-Lookup (India Post API)
  const handlePincodeChange = async (pincodeVal) => {
    const cleaned = pincodeVal.replace(/\D/g, '').slice(0, 6);
    setAddressForm(prev => ({ ...prev, pincode: cleaned }));

    if (cleaned.length === 6) {
      setPincodeLoading(true);
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${cleaned}`);
        const data = await res.json();
        if (data && data[0] && data[0].Status === 'Success' && data[0].PostOffice?.length > 0) {
          const { District, State } = data[0].PostOffice[0];
          setAddressForm(prev => ({
            ...prev,
            city: District,
            state: State
          }));
          toast.success(`Verified: ${District}, ${State}`);
        }
      } catch {
        // Fallback gracefully without blocking manual typing
      } finally {
        setPincodeLoading(false);
      }
    }
  };

  // Save Address Handler
  const handleSaveAddress = async (e) => {
    e.preventDefault();

    if (!addressForm.name.trim()) {
      toast.error('Recipient name is required');
      return;
    }
    if (!/^\d{10}$/.test(addressForm.phone.replace(/\D/g, '').slice(-10))) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!addressForm.line1.trim()) {
      toast.error('Flat, house or building details are required');
      return;
    }
    if (!addressForm.city.trim()) {
      toast.error('City is required');
      return;
    }
    if (!addressForm.state.trim()) {
      toast.error('State is required');
      return;
    }
    if (!/^\d{6}$/.test(addressForm.pincode.trim())) {
      toast.error('Please enter a valid 6-digit Indian postal code');
      return;
    }

    try {
      await updateCustomerProfile({
        address: {
          name: addressForm.name.trim(),
          phone: addressForm.phone.trim(),
          line1: addressForm.line1.trim(),
          line2: addressForm.line2.trim(),
          city: addressForm.city.trim(),
          state: addressForm.state.trim(),
          pincode: addressForm.pincode.trim()
        }
      });
      setIsEditingAddress(false);
      toast.success('Default delivery address saved!');
    } catch {
      toast.error('Failed to save address.');
    }
  };

  // Save Profile Handler
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.full_name.trim()) {
      toast.error('Full name is required');
      return;
    }

    setProfileSaving(true);
    try {
      await updateCustomerProfile({
        full_name: profileForm.full_name.trim(),
        phone: profileForm.phone.trim()
      });
      toast.success('Personal profile details updated!');
    } catch {
      toast.error('Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const savedAddress = profile?.address;

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Profile Header Card */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/80 shadow-luxury-sm mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-stone-900 text-gold-400 border border-gold-400/40 flex items-center justify-center font-serif text-xl font-bold shadow-sm">
              {(profile?.full_name || user?.displayName || user?.email || 'D')[0].toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-serif font-bold text-stone-900">
                  {profile?.full_name || user?.displayName || 'Customer'}
                </h1>
                {isAdmin && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-gold-100 text-gold-900 px-2.5 py-0.5 rounded-full border border-gold-300">
                    Store Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 mt-0.5 font-light">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {isAdmin && (
              <Link
                to="/admin"
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-gold-500 hover:bg-gold-600 text-stone-950 text-xs font-semibold uppercase tracking-wider transition-all duration-200 shadow-sm flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Console</span>
              </Link>
            )}
            <button
              onClick={logout}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-stone-200/80 mb-6 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-semibold transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'orders'
                ? 'border-stone-900 text-stone-900 bg-white/60 rounded-t-xl'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Orders & Invoices</span>
            <span className="text-[10px] bg-stone-100 px-2 py-0.2 rounded-full font-mono tabular-nums">
              {orders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-semibold transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'addresses'
                ? 'border-stone-900 text-stone-900 bg-white/60 rounded-t-xl'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Delivery Addresses</span>
            {savedAddress && (
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-semibold transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'profile'
                ? 'border-stone-900 text-stone-900 bg-white/60 rounded-t-xl'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Personal Profile</span>
          </button>
        </div>

        {/* ================= TAB 1: ORDERS ================= */}
        {activeTab === 'orders' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/80 shadow-luxury-sm">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 mb-6">
              <h2 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-gold-600" />
                <span>Orders & Invoices</span>
              </h2>
              <span className="text-xs text-stone-500 font-light tabular-nums">{orders.length} Placed</span>
            </div>

            {loading ? (
              <Loader text="Loading your jewellery orders..." />
            ) : orders.length === 0 ? (
              <div className="py-12 text-center text-stone-500">
                <Package className="w-10 h-10 text-stone-300 mx-auto mb-3" />
                <p className="text-xs sm:text-sm font-medium text-stone-800">You haven't placed any orders yet.</p>
                <p className="text-[11px] text-stone-400 mt-1">Explore our certified 18K collections with lifetime anti-tarnish warranty.</p>
                <Link to="/category/all" className="mt-4 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 text-xs font-semibold tracking-wider uppercase transition-all duration-200">
                  <span>Start Shopping</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-stone-100 space-y-4">
                {orders.map((ord) => (
                  <div key={ord.id} className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono text-stone-900">#{ord.id}</span>
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                          {ord.status || 'Confirmed'}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-1">
                        {ord.order_items?.length || 1} items • Total: <strong className="font-serif text-stone-900 tabular-nums">{formatINR(ord.total_amount)}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <button
                        onClick={() => generateInvoice(ord)}
                        className="text-xs text-gold-700 hover:text-gold-800 font-semibold flex items-center gap-1 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Invoice PDF</span>
                      </button>
                      <Link
                        to={`/account/orders/${ord.id}`}
                        className="px-3.5 py-1.5 rounded-lg bg-stone-100 hover:bg-gold-100 text-stone-900 text-xs font-semibold transition flex items-center gap-1"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: ADDRESSES (CHASHMALAY PATTERN) ================= */}
        {activeTab === 'addresses' && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/80 shadow-luxury-sm">
              <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 mb-6">
                <div>
                  <h2 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-gold-600" />
                    <span>Saved Delivery Address</span>
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5 font-light">
                    Used for armored vault transit and expedited 1-click checkout across India
                  </p>
                </div>

                {!isEditingAddress && savedAddress && (
                  <button
                    onClick={() => setIsEditingAddress(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-stone-200 hover:border-gold-500 text-stone-700 hover:text-stone-900 text-xs font-semibold transition"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-gold-600" />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              {/* View Mode: Saved Address Card */}
              {!isEditingAddress && savedAddress ? (
                <div className="bg-[#FAF8F5] p-6 rounded-2xl border border-stone-200/80 relative">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-base text-stone-900">
                          {savedAddress.name || profile?.full_name}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                          Default Address
                        </span>
                      </div>
                      <p className="text-xs text-stone-700 mt-2 font-medium leading-relaxed">
                        {savedAddress.line1}
                        {savedAddress.line2 && <span className="block text-stone-500 font-light">{savedAddress.line2}</span>}
                      </p>
                      <p className="text-xs text-stone-900 font-semibold mt-1">
                        {savedAddress.city}, {savedAddress.state} — <span className="font-mono">{savedAddress.pincode}</span>
                      </p>
                      <p className="text-xs text-stone-600 flex items-center gap-1.5 mt-3 font-medium">
                        <Phone className="w-3.5 h-3.5 text-gold-600" />
                        <span>+91 {savedAddress.phone}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-200/60 flex items-center justify-between text-[11px] text-stone-400">
                    <span>Synchronized with insured pan-India express transit</span>
                    <button
                      onClick={() => setIsEditingAddress(true)}
                      className="text-gold-700 hover:text-gold-800 font-semibold underline"
                    >
                      Change Address
                    </button>
                  </div>
                </div>
              ) : !isEditingAddress && !savedAddress ? (
                /* Empty State */
                <div className="py-12 text-center">
                  <div className="w-14 h-14 rounded-full bg-gold-50 border border-gold-200 flex items-center justify-center mx-auto mb-3">
                    <MapPin className="w-6 h-6 text-gold-600" />
                  </div>
                  <h3 className="text-sm font-bold text-stone-900">No saved address yet</h3>
                  <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto font-light">
                    Add your delivery address once, and it will be pre-filled automatically for all future orders.
                  </p>
                  <button
                    onClick={() => setIsEditingAddress(true)}
                    className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 text-xs font-semibold uppercase tracking-wider transition-all duration-200 shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Delivery Address</span>
                  </button>
                </div>
              ) : (
                /* Edit / Add Address Form */
                <form onSubmit={handleSaveAddress} className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Recipient Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Priya Sharma"
                        value={addressForm.name}
                        onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200/80 bg-white focus:outline-none focus:border-gold-500 transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        10-Digit Mobile Number *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-stone-400 font-mono">+91</span>
                        <input
                          type="tel"
                          required
                          placeholder="9820144521"
                          value={addressForm.phone}
                          onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                          className="w-full text-xs pl-12 pr-3.5 py-2.5 rounded-xl border border-stone-200/80 bg-white focus:outline-none focus:border-gold-500 transition font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Flat / House No. / Building / Floor *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 402 Oberoi Splendor, Building 4"
                      value={addressForm.line1}
                      onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200/80 bg-white focus:outline-none focus:border-gold-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Street / Area / Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Near JVLR Junction, Andheri East"
                      value={addressForm.line2}
                      onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200/80 bg-white focus:outline-none focus:border-gold-500 transition"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center justify-between">
                        <span>Pincode *</span>
                        {pincodeLoading && <span className="text-[10px] text-gold-600 font-normal">Checking...</span>}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="6 digits (e.g. 400060)"
                        value={addressForm.pincode}
                        onChange={(e) => handlePincodeChange(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200/80 bg-white focus:outline-none focus:border-gold-500 transition font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        City / District *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Mumbai"
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200/80 bg-white focus:outline-none focus:border-gold-500 transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Maharashtra"
                        value={addressForm.state}
                        onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200/80 bg-white focus:outline-none focus:border-gold-500 transition"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200/80">
                    <button
                      type="button"
                      onClick={() => setIsEditingAddress(false)}
                      className="px-5 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-semibold transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 text-xs font-semibold uppercase tracking-wider transition-all duration-200 shadow-sm"
                    >
                      Save Delivery Address
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 3: PERSONAL PROFILE ================= */}
        {activeTab === 'profile' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/80 shadow-luxury-sm">
            <div className="pb-4 border-b border-stone-200/80 mb-6">
              <h2 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
                <User className="w-5 h-5 text-gold-600" />
                <span>Personal Profile & Security</span>
              </h2>
              <p className="text-xs text-stone-500 mt-0.5 font-light">
                Manage your name, linked contact number, and authentication details
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.full_name}
                  onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200/80 bg-white focus:outline-none focus:border-gold-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Primary Mobile Number
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 9820144521"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200/80 bg-white focus:outline-none focus:border-gold-500 transition font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Registered Email Address (Secured via Firebase)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-500 cursor-not-allowed font-mono"
                />
                <span className="text-[10px] text-stone-400 mt-1 block">
                  Email is secured for order confirmation, invoices, and password resets.
                </span>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 text-xs font-semibold uppercase tracking-wider transition-all duration-200 shadow-sm disabled:opacity-50"
                >
                  {profileSaving ? 'Saving...' : 'Update Profile Details'}
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
