// src/pages/Admin/Coupons.jsx
// Coupons and discounts management — Light Luxury Theme

import { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, CheckCircle2, Copy, Sparkles } from 'lucide-react';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { subscribeCoupons, saveCoupon, deleteCoupon } from '../../lib/firebase';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newCode, setNewCode] = useState('');
  const [discountType, setDiscountType] = useState('Percentage');
  const [newValue, setNewValue] = useState('');
  const [minOrder, setMinOrder] = useState('499');

  useEffect(() => {
    setLoading(true);
    const safetyTimer = setTimeout(() => setLoading(false), 800);
    const unsubscribe = subscribeCoupons(
      (data) => {
        setCoupons(data || []);
        setLoading(false);
      },
      (err) => {
        console.error("Coupons subscription error:", err);
        setLoading(false);
      }
    );
    return () => {
      clearTimeout(safetyTimer);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    const formattedCode = newCode.trim().toUpperCase();
    if (coupons.some(c => c.code === formattedCode)) {
      toast.error('Coupon code already exists');
      return;
    }

    const isPct = discountType === 'Percentage';
    const numericVal = parseFloat(newValue.replace(/[^0-9.]/g, '')) || (isPct ? 10 : 100);

    const payload = {
      code: formattedCode,
      type: discountType,
      value: newValue.trim() || (isPct ? `${numericVal}%` : `₹${numericVal}`),
      discount_percentage: isPct ? numericVal : null,
      discount_amount: !isPct ? numericVal : null,
      min_purchase: Number(minOrder) || 0,
      minOrder: Number(minOrder) || 0,
      is_active: true,
      status: "Active"
    };

    try {
      await saveCoupon(payload);
      setNewCode('');
      setNewValue('');
      setMinOrder('499');
      toast.success(`Coupon ${formattedCode} created! ✨`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to save coupon');
    }
  };

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    toast.success(`Copied "${code}" to clipboard!`, { icon: '📋' });
  };

  const toggleStatus = async (coupon) => {
    const nextStatus = coupon.status === 'Active' ? 'Paused' : 'Active';
    try {
      await saveCoupon({ ...coupon, status: nextStatus, is_active: nextStatus === 'Active' }, coupon.id);
      toast(`Coupon marked ${nextStatus}`);
    } catch (err) {
      toast.error('Failed to update coupon status');
    }
  };

  const handleDeleteCoupon = async (coupon) => {
    if (!window.confirm(`Delete coupon "${coupon.code}"?`)) return;
    try {
      if (coupon.id) {
        await deleteCoupon(coupon.id);
      }
      setCoupons(prev => prev.filter(c => c.id !== coupon.id && c.code !== coupon.code));
      toast.success(`Coupon ${coupon.code} deleted`);
    } catch (err) {
      toast.error('Failed to delete coupon');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200/80">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Coupons & Promotions</h1>
              <p className="text-xs text-stone-500 mt-1">Configure checkout discount vouchers, minimum spend limits, and marketing promotional codes.</p>
            </div>
          </div>

          {/* Add Coupon Card */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm">
            <h2 className="text-sm font-semibold text-stone-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-600" />
              Create Promotional Voucher
            </h2>
            <form onSubmit={handleAddCoupon} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1.5">Coupon Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. FESTIVE20"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-stone-200/80 uppercase text-stone-900 font-mono placeholder-stone-400 focus:outline-none focus:border-gold-500 shadow-sm transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1.5">Discount Type</label>
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-stone-200/80 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm transition-colors"
                >
                  <option value="Percentage">Percentage (%)</option>
                  <option value="Flat Off">Flat Off (₹)</option>
                  <option value="BOGO Bundle">BOGO Bundle</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1.5">Discount Value</label>
                <input
                  type="text"
                  placeholder={discountType === 'Percentage' ? 'e.g. 20%' : 'e.g. ₹150'}
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-stone-200/80 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-gold-500 shadow-sm transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1.5">Min Order (₹)</label>
                <input
                  type="number"
                  placeholder="499"
                  value={minOrder}
                  onChange={(e) => setMinOrder(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-stone-200/80 text-stone-900 font-mono tabular-nums focus:outline-none focus:border-gold-500 shadow-sm transition-colors"
                />
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-semibold text-xs transition shadow-sm flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Activate Code</span>
                </button>
              </div>
            </form>
          </div>

          {/* Coupon Table */}
          <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-[11px] uppercase tracking-wider text-stone-500 border-b border-stone-200/80 bg-stone-50/70">
                  <tr>
                    <th className="p-4">Promo Voucher</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Discount Benefit</th>
                    <th className="p-4">Min Spend Threshold</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center">
                        <Loader text="Loading coupons from Firestore..." />
                      </td>
                    </tr>
                  ) : coupons.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-stone-500">
                        <Sparkles className="w-8 h-8 text-gold-500 mx-auto mb-2 opacity-60" />
                        <p className="font-semibold text-stone-800">No active coupons in store</p>
                        <p className="text-xs text-stone-400 mt-1">Use the form above to create your first promotional discount voucher.</p>
                      </td>
                    </tr>
                  ) : (
                    coupons.map((c) => (
                      <tr key={c.id || c.code} className="hover:bg-stone-50/60 transition-colors">
                        <td className="p-4">
                          <div className="inline-flex items-center gap-2">
                            <span className="font-mono font-bold text-stone-900 bg-stone-100 px-2.5 py-1 rounded-lg border border-stone-200 tracking-wider">
                              {c.code}
                            </span>
                            <button
                              onClick={() => copyCode(c.code)}
                              className="p-1 rounded text-stone-400 hover:text-stone-700 transition"
                              title="Copy code"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="p-4 font-medium text-stone-700">{c.type || (c.discount_percentage ? 'Percentage' : 'Flat Off')}</td>
                        <td className="p-4 font-serif font-bold text-stone-900 text-sm tabular-nums">
                          {c.value || (c.discount_percentage ? `${c.discount_percentage}% OFF` : `₹${c.discount_amount} OFF`)}
                        </td>
                        <td className="p-4 font-mono text-stone-600 tabular-nums">
                          {(c.min_purchase || c.minOrder) > 0 ? `₹${(c.min_purchase || c.minOrder).toLocaleString('en-IN')}` : 'No minimum'}
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => toggleStatus(c)}
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border transition ${
                              c.status === 'Active' || c.is_active !== false
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-stone-100 border-stone-200 text-stone-500'
                            }`}
                          >
                            {c.status || (c.is_active !== false ? 'Active' : 'Paused')}
                          </button>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleDeleteCoupon(c)}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Delete voucher"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
