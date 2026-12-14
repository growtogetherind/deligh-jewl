// src/pages/Admin/Offers.jsx
// Promotional banners, festive discounts & flash sales manager.

import { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, Tag, Sparkles } from 'lucide-react';
import { getOffers, saveOffer, deleteOffer, subscribeOffers } from '../../lib/firebase';
import { uploadImage } from '../../lib/cloudinary';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { useConfirm } from '../../context/ConfirmContext';
import toast from 'react-hot-toast';

const EMPTY_OFFER = {
  title: '',
  description: '',
  code: '',
  bg_image: '',
  color_preset: 'from-amber-600/80 to-amber-950/80',
  is_active: true
};

const COLOR_PRESETS = [
  { name: 'Royal Gold', value: 'from-amber-600/80 to-amber-950/80' },
  { name: 'Deep Emerald', value: 'from-emerald-600/80 to-teal-950/80' },
  { name: 'Ruby Sunset', value: 'from-rose-600/80 to-rose-950/80' },
  { name: 'Midnight Onyx', value: 'from-slate-800/80 to-black/80' },
];

export default function AdminOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_OFFER);
  const [saving, setSaving] = useState(false);
  const { confirm } = useConfirm();

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeOffers(
      (data) => {
        setOffers(data || []);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const toastId = toast.loading('Uploading offer banner...');
    const { url, error } = await uploadImage(file, 'offers', { isBanner: true });

    if (error) {
      toast.error(`Upload failed: ${error}`, { id: toastId });
    } else {
      setForm(prev => ({ ...prev, bg_image: url }));
      toast.success('Offer image uploaded!', { id: toastId });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Offer title is required');

    setSaving(true);
    const { error } = await saveOffer(form, editing);

    if (error) {
      toast.error('Failed to save offer');
    } else {
      toast.success(editing ? 'Offer updated' : 'Offer created');
      setShowForm(false);
      setEditing(null);
      setForm(EMPTY_OFFER);
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    const ok = await confirm({
      title: 'Delete Offer',
      message: 'Are you sure you want to remove this promotion?'
    });
    if (!ok) return;

    const { error } = await deleteOffer(id);
    if (error) toast.error('Failed to delete');
    else toast.success('Offer removed');
  };

  const openEdit = (off) => {
    setEditing(off.id);
    setForm(off);
    setShowForm(true);
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />
      <div className="flex-1 p-6 lg:p-10 max-w-7xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-8 border-b border-stone-200/80">
          <div>
            <h1 className="text-2xl font-serif font-bold text-stone-900 flex items-center gap-2">
              <Tag className="w-6 h-6 text-gold-600" />
              Promotions & Festive Offers
            </h1>
            <p className="text-xs text-stone-500 mt-1">Configure seasonal discount cards and banner popups</p>
          </div>
          <button
            onClick={() => {
              setEditing(null);
              setForm(EMPTY_OFFER);
              setShowForm(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-bold rounded-xl text-xs shadow-sm transition-all active:scale-95"
          >
            <Plus size={16} /> Add Offer
          </button>
        </div>

        {/* Modal Form */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4">
            <div className="bg-white border border-stone-200/80 rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-stone-200/80">
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  {editing ? 'Edit Offer' : 'New Promotion Card'}
                </h3>
                <button onClick={() => setShowForm(false)} className="text-stone-400 hover:text-stone-700 p-1 rounded-lg">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4 mt-4">
                <div>
                  <label className="text-xs font-semibold text-stone-700">Offer Title</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Festive Anti-Tarnish Special"
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 text-xs focus:border-gold-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700">Description</label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="e.g. Flat 15% off on handcrafted choker sets & earrings + free express delivery"
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 text-xs focus:border-gold-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700">Coupon Code (Optional)</label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. DELIGHT10"
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 text-xs font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700">Color Gradient Preset</label>
                  <select
                    value={form.color_preset}
                    onChange={(e) => setForm({ ...form, color_preset: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 text-xs"
                  >
                    {COLOR_PRESETS.map(p => (
                      <option key={p.value} value={p.value}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700">Background Image (Optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="w-full mt-1.5 text-xs text-stone-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-stone-100 file:text-stone-800 hover:file:bg-stone-200"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="offer_active"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="w-4 h-4 accent-gold-500 rounded"
                  />
                  <label htmlFor="offer_active" className="text-xs text-stone-700 font-semibold cursor-pointer">Active Promotion</label>
                </div>

                <div className="flex gap-3 pt-4 border-t border-stone-200/80">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 py-2.5 rounded-xl bg-stone-100 text-xs font-bold text-stone-700 hover:bg-stone-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs hover:bg-gold-500 hover:text-stone-950 disabled:opacity-50 transition-colors shadow-sm"
                  >
                    {saving ? 'Saving...' : 'Save Promotion'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Offers Grid */}
        {loading ? (
          <div className="p-12 text-center text-stone-400 text-xs">Loading offers...</div>
        ) : offers.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-stone-200/80 mt-6 shadow-sm">
            <Tag className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-stone-900">No active promotional cards</p>
            <p className="text-xs text-stone-500 mt-1">Create festive banners and discount cards to delight your customers</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {offers.map(off => (
              <div
                key={off.id}
                className={`rounded-2xl p-6 bg-gradient-to-br ${off.color_preset || 'from-amber-600/80 to-amber-950/80'} border border-white/20 text-white flex flex-col justify-between shadow-md relative overflow-hidden`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 border border-white/20">
                      {off.is_active ? 'Active' : 'Disabled'}
                    </span>
                    {off.code && (
                      <span className="font-mono text-xs font-black tracking-widest bg-black/40 px-2.5 py-1 rounded-lg border border-white/20">
                        {off.code}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif font-bold text-lg text-white">{off.title}</h3>
                  <p className="text-xs text-white/90 mt-1.5 leading-relaxed">{off.description}</p>
                </div>

                <div className="pt-4 mt-6 border-t border-white/20 flex items-center justify-end gap-2">
                  <button
                    onClick={() => openEdit(off)}
                    className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(off.id)}
                    className="p-2 rounded-lg bg-black/30 hover:bg-rose-500/40 text-rose-200 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

