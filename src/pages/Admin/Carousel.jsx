// src/pages/Admin/Carousel.jsx
// Hero Banners & Slider management for Delight Jewellery — Light Luxury Theme

import { useState, useEffect } from 'react';
import { 
  Plus, X, Edit3, Trash2, ExternalLink, Image as ImageIcon, Eye, EyeOff, Sparkles,
  ArrowUp, ArrowDown, UploadCloud, Loader2 
} from 'lucide-react';
import { getCarouselItems, saveCarouselItem, deleteCarouselItem, subscribeCarouselItems } from '../../lib/firebase';
import { uploadToCloudinary } from '../../lib/cloudinary';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { useConfirm } from '../../context/ConfirmContext';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';

const EMPTY_ITEM = {
  title: '',
  subtitle: '',
  image: '',
  mobile_image: '',
  link: '/category/necklaces',
  order: 1,
  is_active: true,
  theme: 'gold'
};

const DEFAULT_STARTER_BANNERS = [
  {
    id: 'banner_sovereign',
    title: 'The Sovereign Solitaire & Polki Edit',
    subtitle: 'Premium Anti-Tarnish Artificial Jewellery & Handcrafted Designer Suites',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBlAcFF-VS54opOWSLemRAytRjA5cPDg9gF-dHgjEuXte3Lp22FhvsOSrdLr2cdewZVg6l9QwAypH0lxvUlGLyey88B6AnadaqM-TNR8DfcbyBBqU7Tk56JvEv-u2d2A6ODS2ywX1xecvoOh7KWdB39qy7kf8w0FTvu4kJQqO9pyWNubKcAW1V54AH3Bde6_Ihz_GGFHhN3P0fOF01s2lb-sr_BGtRXuWUDIpEq5ub-W6hTb71HU8Aj',
    link: '/category/necklaces',
    order: 1,
    is_active: true
  },
  {
    id: 'banner_kundan',
    title: 'Handcrafted Royal Kundan Choker Sets',
    subtitle: 'Authentic Meenakari Reverse Foil Enamel & Radiant Emerald Bead Tassels',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1600&q=85',
    link: '/category/necklaces',
    order: 2,
    is_active: true
  }
];

export default function AdminCarousel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);
  const { confirm } = useConfirm();

  useEffect(() => {
    setLoading(true);
    const safetyTimer = setTimeout(() => setLoading(false), 800);
    const unsubscribe = subscribeCarouselItems(
      (data) => {
        if (data && data.length > 0) {
          const sorted = [...data].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
          setItems(sorted);
        } else {
          setItems(DEFAULT_STARTER_BANNERS);
        }
        setLoading(false);
      },
      () => {
        setItems(DEFAULT_STARTER_BANNERS);
        setLoading(false);
      }
    );
    return () => {
      clearTimeout(safetyTimer);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleFileUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(field);
    const toastId = toast.loading('Uploading banner to Cloudinary...');
    try {
      const res = await uploadToCloudinary(file, { folder: 'carousel' });
      if (res.error) {
        toast.error(`Upload failed: ${res.error}`, { id: toastId });
      } else if (res.secureUrl || res.url) {
        const finalUrl = res.secureUrl || res.url;
        setForm(prev => ({ ...prev, [field]: finalUrl }));
        toast.success('Banner photo uploaded! ✨', { id: toastId });
      }
    } catch (err) {
      toast.error('Upload failed', { id: toastId });
    } finally {
      setUploadingField(null);
    }
    e.target.value = '';
  };

  const handleRemoveImage = (field) => {
    setForm(prev => ({ ...prev, [field]: '' }));
    toast.success('Image removed from banner');
  };

  const handleMovePriority = async (item, direction) => {
    const currentIndex = items.findIndex(i => i.id === item.id);
    if (currentIndex === -1) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    const targetItem = items[targetIndex];
    const currentOrder = Number(item.order) || (currentIndex + 1);
    const targetOrder = Number(targetItem.order) || (targetIndex + 1);

    const newCurrentOrder = targetOrder === currentOrder ? (direction === 'up' ? currentOrder - 1 : currentOrder + 1) : targetOrder;
    const newTargetOrder = currentOrder;

    try {
      await Promise.all([
        saveCarouselItem({ ...item, order: newCurrentOrder }, item.id || null),
        saveCarouselItem({ ...targetItem, order: newTargetOrder }, targetItem.id || null)
      ]);
      toast.success('Banner order updated');
    } catch (err) {
      toast.error('Failed to update banner order');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.image) return toast.error('Desktop banner image is required');

    setSaving(true);
    const orderNum = form.order !== '' ? Number(form.order) : (items.length + 1);

    const payload = {
      ...form,
      order: orderNum,
      is_active: form.is_active !== false
    };

    const { error } = await saveCarouselItem(payload, editing);

    if (error) {
      toast.error('Failed to save banner: ' + error);
    } else {
      toast.success(editing ? 'Banner updated! ✨' : 'Banner created! ✨');
      setShowForm(false);
      setEditing(null);
      setForm(EMPTY_ITEM);
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    const ok = await confirm({
      title: 'Delete Hero Banner',
      message: 'Are you sure you want to remove this slide from the storefront homepage?'
    });
    if (!ok) return;

    const { error } = await deleteCarouselItem(id);
    if (error) toast.error('Failed to delete banner');
    else toast.success('Banner removed from slider');
  };

  const openEdit = (item) => {
    setEditing(item.id || null);
    setForm({
      title: item.title || '',
      subtitle: item.subtitle || '',
      image: item.image || '',
      mobile_image: item.mobile_image || '',
      link: item.link || '',
      order: item.order !== undefined ? item.order : 1,
      is_active: item.is_active !== false,
      theme: item.theme || 'gold'
    });
    setShowForm(true);
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />
      <div className="flex-1 p-6 lg:p-10 max-w-7xl overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-8 border-b border-stone-200/80">
          <div>
            <span className="text-xs text-gold-700 font-semibold tracking-widest uppercase">Homepage Hero Studio</span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-gold-600" />
              <span>Hero Slider Banners</span>
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Add hero banners, manage slide order, upload or remove high-resolution photography, and set promo links.
            </p>
          </div>

          <button
            onClick={() => {
              setEditing(null);
              setForm({
                ...EMPTY_ITEM,
                order: items.length + 1
              });
              setShowForm(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-bold rounded-xl text-xs shadow-md transition-all active:scale-95"
          >
            <Plus size={16} />
            <span>Add New Banner Slide</span>
          </button>
        </div>

        {/* Modal Form */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 backdrop-blur-sm p-4">
            <div className="bg-white border border-stone-200/80 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl space-y-5">
              
              <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                <div>
                  <h3 className="font-serif font-bold text-lg text-stone-900">
                    {editing ? 'Edit Hero Banner' : 'Create New Hero Slide'}
                  </h3>
                  <p className="text-xs text-stone-500">Configure slide headline, images, and click-through action</p>
                </div>
                <button 
                  onClick={() => setShowForm(false)} 
                  className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4 text-xs">
                
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Banner Headline</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Handcrafted Royal Kundan Choker Sets"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm text-xs"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Sub-headline / Promotional Tag</label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="e.g. Authentic Meenakari Reverse Foil Enamel & Emerald Tassels"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm text-xs"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Target Link (When clicked)</label>
                  <input
                    type="text"
                    value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                    placeholder="/category/necklaces or /offers"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm text-xs font-mono"
                  />
                </div>

                {/* Desktop Banner Image */}
                <div className="space-y-2 p-4 rounded-2xl bg-stone-50/70 border border-stone-200/80">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-stone-800 block">Desktop Banner Image (1920x800) *</label>
                    {form.image && (
                      <button
                        type="button"
                        onClick={() => handleRemoveImage('image')}
                        className="text-[11px] text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 transition"
                      >
                        <Trash2 size={13} />
                        <span>Remove Image</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-center">
                    {form.image ? (
                      <div className="relative w-36 h-20 rounded-xl border border-stone-200 overflow-hidden bg-white shrink-0 shadow-sm group">
                        <img src={form.image} alt="Desktop Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage('image')}
                          className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-[11px] font-semibold"
                        >
                          <Trash2 size={14} /> Clear
                        </button>
                      </div>
                    ) : (
                      <div className="w-36 h-20 rounded-xl border-2 border-dashed border-stone-300 bg-white flex flex-col items-center justify-center text-stone-400 shrink-0">
                        <ImageIcon size={20} className="mb-1 text-stone-300" />
                        <span className="text-[10px]">No Banner</span>
                      </div>
                    )}

                    <div className="flex-1 w-full space-y-2">
                      <label className={`w-full flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed cursor-pointer transition ${
                        uploadingField === 'image' 
                          ? 'bg-gold-50 border-gold-400' 
                          : 'bg-white border-stone-300 hover:border-gold-500 hover:bg-gold-50/30'
                      }`}>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingField === 'image'}
                          onChange={(e) => handleFileUpload(e, 'image')}
                          className="hidden"
                        />
                        {uploadingField === 'image' ? (
                          <div className="flex items-center gap-2 text-stone-700 font-medium">
                            <Loader2 className="w-4 h-4 animate-spin text-gold-600" />
                            <span>Uploading banner to Cloudinary...</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-stone-700 font-semibold">
                            <UploadCloud className="w-4 h-4 text-gold-600" />
                            <span>{form.image ? 'Change Desktop Banner' : 'Upload Desktop Banner'}</span>
                          </div>
                        )}
                      </label>

                      <input
                        type="url"
                        value={form.image}
                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                        placeholder="Or paste banner image URL..."
                        className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 font-mono text-[11px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Priority / Display Order & Active */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1">
                      Slide Order # (1 = First Slide)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={form.order}
                      onChange={(e) => setForm({ ...form, order: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm font-mono text-center font-bold text-sm"
                    />
                  </div>

                  <div className="flex flex-col justify-center pt-2">
                    <label className="flex items-center gap-2.5 cursor-pointer p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                      <input
                        type="checkbox"
                        checked={form.is_active}
                        onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                        className="w-4 h-4 text-gold-600 rounded focus:ring-gold-500"
                      />
                      <div>
                        <span className="font-semibold text-stone-800 block">Active in Slider</span>
                        <span className="text-[10px] text-stone-500">Live on storefront homepage</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 py-3 rounded-xl bg-stone-100 text-xs font-bold text-stone-700 hover:bg-stone-200 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploadingField !== null}
                    className="flex-1 py-3 rounded-xl bg-stone-900 text-white hover:bg-gold-500 hover:text-stone-950 font-bold text-xs transition shadow-md disabled:opacity-50"
                  >
                    {saving ? 'Saving Banner...' : (editing ? 'Update Banner' : 'Publish Banner')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Banner List */}
        {loading ? (
          <div className="py-16">
            <Loader text="Loading hero banners from Firestore..." />
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-stone-200/80 shadow-sm mt-6">
            <ImageIcon className="w-12 h-12 text-stone-400 mx-auto mb-3" />
            <p className="text-sm font-semibold text-stone-800">No banners created yet</p>
            <p className="text-xs text-stone-500 mt-1">Add hero slides to showcase collections and festive discounts</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {items.map((item, idx) => (
              <div 
                key={item.id || idx} 
                className="bg-white border border-stone-200/80 shadow-sm rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow group"
              >
                <div>
                  <div className="relative aspect-[21/9] bg-stone-900 overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                    
                    {/* Top status & priority badges */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
                      <span className="px-2.5 py-1 rounded-full bg-stone-900/90 text-gold-300 text-[10px] font-bold tracking-wide backdrop-blur-sm shadow">
                        Slide #{item.order ?? (idx + 1)}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border backdrop-blur-sm ${
                        item.is_active !== false 
                          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' 
                          : 'bg-rose-950/80 text-rose-300 border-rose-500/40'
                      }`}>
                        {item.is_active !== false ? 'Active' : 'Disabled'}
                      </span>
                    </div>

                    {/* Order Move Arrows */}
                    <div className="absolute top-3 right-3 flex items-center gap-1 z-10">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMovePriority(item, 'up')}
                        className="w-7 h-7 rounded-lg bg-black/60 hover:bg-gold-500 text-white disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center backdrop-blur-sm transition"
                        title="Move Slide Earlier"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => handleMovePriority(item, 'down')}
                        className="w-7 h-7 rounded-lg bg-black/60 hover:bg-gold-500 text-white disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center backdrop-blur-sm transition"
                        title="Move Slide Later"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="p-5">
                    <h4 className="font-serif font-bold text-base text-stone-900">{item.title || 'Untitled Banner'}</h4>
                    {item.subtitle && (
                      <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed">{item.subtitle}</p>
                    )}
                    {item.link && (
                      <p className="text-[11px] text-gold-700 mt-2.5 flex items-center gap-1.5 font-medium">
                        <ExternalLink size={12} /> <span>Links to: {item.link}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center justify-between border-t border-stone-100 mt-2">
                  <span className="text-[10px] text-stone-400 font-semibold uppercase tracking-wider">
                    Position {idx + 1} of {items.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(item)}
                      className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs transition flex items-center gap-1"
                    >
                      <Edit3 size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                      title="Delete Banner"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
