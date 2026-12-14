// src/pages/Admin/Categories.jsx
// Jewellery categories management with live image upload, removal & priority ordering — Light Luxury Theme

import { useEffect, useState } from 'react';
import { 
  Image as ImageIcon, Plus, Edit3, Trash2, X, Sparkles, 
  ArrowUp, ArrowDown, UploadCloud, Loader2, Link2, CheckCircle2 
} from 'lucide-react';
import { getCategories, saveCategory, deleteCategory, subscribeCategories } from '../../lib/firebase';
import { uploadToCloudinary } from '../../lib/cloudinary';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { useConfirm } from '../../context/ConfirmContext';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  image: '',
  sort_order: 1,
  is_active: true,
};

const DEFAULT_STORE_CATEGORIES = [
  { name: 'Earrings', slug: 'earrings', description: 'Jhumkas, Studs, Drops & Daily Hoops', sort_order: 1, is_active: true, image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80' },
  { name: 'Necklaces', slug: 'necklaces', description: 'Chokers, Chains & Royal Bridal Sets', sort_order: 2, is_active: true, image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80' },
  { name: 'Bangles', slug: 'bangles', description: 'Kadas, Cuffs & Designer Bangles', sort_order: 3, is_active: true, image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80' },
  { name: 'Bracelets', slug: 'bracelets', description: 'Tennis Bracelets & Minimalist Charms', sort_order: 4, is_active: true, image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80' },
];

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const { confirm } = useConfirm();

  useEffect(() => {
    setLoading(true);
    const safetyTimer = setTimeout(() => setLoading(false), 800);
    const unsubscribe = subscribeCategories(
      (data) => {
        if (!data || data.length === 0) {
          setCategories(DEFAULT_STORE_CATEGORIES);
        } else {
          // Sort by priority (sort_order ascending)
          const sorted = [...data].sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
          setCategories(sorted);
        }
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => {
      clearTimeout(safetyTimer);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Upload or replace category image to Cloudinary
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const toastId = toast.loading('Uploading category image to Cloudinary...');
    try {
      const res = await uploadToCloudinary(file, { folder: 'categories' });
      if (res.error) {
        toast.error(`Upload failed: ${res.error}`, { id: toastId });
      } else if (res.secureUrl || res.url) {
        const finalUrl = res.secureUrl || res.url;
        setForm(prev => ({ ...prev, image: finalUrl }));
        toast.success('Category cover image uploaded! ✨', { id: toastId });
      }
    } catch (err) {
      toast.error('Image upload failed', { id: toastId });
    } finally {
      setUploadingImage(false);
    }
    e.target.value = '';
  };

  // Remove category image
  const handleRemoveImage = () => {
    setForm(prev => ({ ...prev, image: '' }));
    toast.success('Image removed from category');
  };

  // Quick Priority adjustment (Move Up = higher priority, Move Down = lower priority)
  const handleMovePriority = async (cat, direction) => {
    const currentIndex = categories.findIndex(c => (c.id && c.id === cat.id) || c.slug === cat.slug);
    if (currentIndex === -1) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const targetCat = categories[targetIndex];
    const currentOrder = Number(cat.sort_order) || (currentIndex + 1);
    const targetOrder = Number(targetCat.sort_order) || (targetIndex + 1);

    // Swap orders
    const newCurrentOrder = targetOrder === currentOrder ? (direction === 'up' ? currentOrder - 1 : currentOrder + 1) : targetOrder;
    const newTargetOrder = currentOrder;

    try {
      // If either category does not have an ID yet (default template), save it to create one
      await Promise.all([
        saveCategory({ ...cat, sort_order: newCurrentOrder }, cat.id || null),
        saveCategory({ ...targetCat, sort_order: newTargetOrder }, targetCat.id || null)
      ]);
      toast.success('Category priority updated');
    } catch (err) {
      toast.error('Failed to update priority');
    }
  };

  // Save / Update Category
  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Category name is required');

    setSaving(true);
    const slug = (form.slug || '').trim() || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    // Default order to highest+1 if not set
    const sortOrder = form.sort_order !== '' ? Number(form.sort_order) : (categories.length + 1);

    const payload = {
      name: form.name.trim(),
      slug,
      description: (form.description || '').trim(),
      image: form.image || '',
      sort_order: sortOrder,
      is_active: form.is_active !== false,
    };

    const { error } = await saveCategory(payload, editing);

    if (error) {
      toast.error('Failed to save category: ' + error);
    } else {
      toast.success(editing ? 'Category updated successfully! ✨' : 'Category created successfully! ✨');
      setShowForm(false);
      setEditing(null);
      setForm(EMPTY_FORM);
    }
    setSaving(false);
  };

  // Delete Category (handles both Firestore docs and template defaults)
  const handleDelete = async (cat) => {
    const ok = await confirm({
      title: 'Delete Category',
      message: `Are you sure you want to delete the "${cat.name}" category? Products under this category will remain, but the category tile will be removed from the storefront.`
    });
    if (!ok) return;

    if (cat.id) {
      const { error } = await deleteCategory(cat.id);
      if (error) toast.error('Failed to delete category');
      else toast.success(`Category "${cat.name}" deleted`);
    } else {
      // For default template category without an id, remove from list and persist the remaining ones to Firestore
      const remaining = categories.filter(c => c.slug !== cat.slug);
      setCategories(remaining);
      for (const item of remaining) {
        await saveCategory(item, item.id || null);
      }
      toast.success(`Category "${cat.name}" removed`);
    }
  };

  const openEdit = (cat) => {
    setEditing(cat.id || null);
    setForm({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      image: cat.image || '',
      sort_order: cat.sort_order !== undefined ? cat.sort_order : 1,
      is_active: cat.is_active !== false,
    });
    setShowForm(true);
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />
      <div className="flex-1 p-6 lg:p-10 max-w-7xl overflow-y-auto">
        
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-8 border-b border-stone-200/80">
          <div>
            <span className="text-xs text-gold-700 font-semibold tracking-widest uppercase">Storefront Navigation</span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-gold-600" />
              <span>Jewellery Categories</span>
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Add new categories, manage priority ordering (which appears first on storefront), and upload or remove cover photography.
            </p>
          </div>

          <button
            onClick={() => {
              setEditing(null);
              setForm({
                ...EMPTY_FORM,
                sort_order: categories.length + 1
              });
              setShowForm(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-bold rounded-xl text-xs shadow-md transition-all active:scale-95"
          >
            <Plus size={16} />
            <span>Add New Category</span>
          </button>
        </div>

        {/* Modal Form: Add / Edit Category */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 backdrop-blur-sm p-4">
            <div className="bg-white border border-stone-200/80 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl space-y-5">
              
              <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                <div>
                  <h3 className="font-serif font-bold text-lg text-stone-900">
                    {editing ? 'Edit Jewellery Category' : 'Create New Category'}
                  </h3>
                  <p className="text-xs text-stone-500">Configure name, priority order, and cover image</p>
                </div>
                <button 
                  onClick={() => setShowForm(false)} 
                  className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4 text-xs">
                
                {/* Category Name & Slug */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1">Category Title *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => {
                        const name = e.target.value;
                        setForm(prev => ({
                          ...prev,
                          name,
                          slug: editing ? prev.slug : name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                        }));
                      }}
                      placeholder="e.g. Bridal Chokers or Rings"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-stone-700 block mb-1">URL Slug</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      placeholder="e.g. bridal-chokers"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Short Description</label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="e.g. Handcrafted anti-tarnish Kundan and Polki suites"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm text-xs"
                  />
                </div>

                {/* Category Image: Upload, Paste URL, or Remove */}
                <div className="space-y-2 p-4 rounded-2xl bg-stone-50/70 border border-stone-200/80">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-stone-800 block">Category Cover Image</label>
                    {form.image && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="text-[11px] text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 transition"
                      >
                        <Trash2 size={13} />
                        <span>Remove Image</span>
                      </button>
                    )}
                  </div>

                  {/* Image Preview & Upload Control */}
                  <div className="flex flex-col sm:flex-row gap-4 items-center">
                    {form.image ? (
                      <div className="relative w-28 h-24 rounded-xl border border-stone-200 overflow-hidden bg-white shrink-0 shadow-sm group">
                        <img 
                          src={form.image} 
                          alt="Cover Preview" 
                          className="w-full h-full object-cover" 
                        />
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-[11px] font-semibold"
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                    ) : (
                      <div className="w-28 h-24 rounded-xl border-2 border-dashed border-stone-300 bg-white flex flex-col items-center justify-center text-stone-400 shrink-0">
                        <ImageIcon size={24} className="mb-1 text-stone-300" />
                        <span className="text-[10px]">No Image</span>
                      </div>
                    )}

                    <div className="flex-1 w-full space-y-2">
                      <label className={`w-full flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed cursor-pointer transition ${
                        uploadingImage 
                          ? 'bg-gold-50 border-gold-400' 
                          : 'bg-white border-stone-300 hover:border-gold-500 hover:bg-gold-50/30'
                      }`}>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingImage}
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                        {uploadingImage ? (
                          <div className="flex items-center gap-2 text-stone-700 font-medium">
                            <Loader2 className="w-4 h-4 animate-spin text-gold-600" />
                            <span>Uploading to Cloudinary...</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-stone-700 font-semibold">
                            <UploadCloud className="w-4 h-4 text-gold-600" />
                            <span>{form.image ? 'Change Photo from Device' : 'Upload Image from Device'}</span>
                          </div>
                        )}
                      </label>

                      <input
                        type="url"
                        value={form.image}
                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                        placeholder="Or paste external image URL..."
                        className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 font-mono text-[11px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Priority / Sort Order & Active Toggle */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1">
                      Priority Order # (Lower = Displays First)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={form.sort_order}
                      onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                      placeholder="1"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm font-mono text-center font-bold text-sm"
                    />
                    <span className="text-[10px] text-stone-400 block mt-1">
                      1 appears first on Home page and Navbar, then 2, 3...
                    </span>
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
                        <span className="font-semibold text-stone-800 block">Show on Storefront</span>
                        <span className="text-[10px] text-stone-500">Live in navigation and homepage</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Modal Buttons */}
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
                    disabled={saving || uploadingImage}
                    className="flex-1 py-3 rounded-xl bg-stone-900 text-white hover:bg-gold-500 hover:text-stone-950 font-bold text-xs transition shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    <span>{editing ? 'Update Category' : 'Save Category'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Categories Grid */}
        {loading ? (
          <div className="py-16">
            <Loader text="Loading jewellery categories..." />
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-stone-200 mt-6 p-8">
            <Sparkles className="w-10 h-10 text-gold-500 mx-auto mb-3 opacity-60" />
            <h3 className="font-serif font-bold text-lg text-stone-900">No Categories Configured</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              Create categories such as Earrings, Necklaces, Bangles, and Chokers to organize your store.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
            {categories.map((cat, idx) => (
              <div 
                key={cat.id || cat.slug || idx} 
                className="bg-white border border-stone-200/80 shadow-sm rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow group"
              >
                {/* Image Cover */}
                <div className="relative aspect-[16/10] bg-stone-100 overflow-hidden border-b border-stone-100">
                  {cat.image ? (
                    <img 
                      src={cat.image} 
                      alt={cat.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-stone-300 bg-stone-50">
                      <ImageIcon className="w-8 h-8 mb-1" />
                      <span className="text-[10px] text-stone-400">No Photo</span>
                    </div>
                  )}

                  {/* Priority Badge */}
                  <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-stone-900/90 text-gold-300 text-[10px] font-bold tracking-wide backdrop-blur-sm shadow">
                      Priority #{cat.sort_order ?? (idx + 1)}
                    </span>
                    {cat.is_active === false && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-900/90 text-white text-[10px] font-semibold backdrop-blur-sm">
                        Hidden
                      </span>
                    )}
                  </div>

                  {/* Quick Priority Move Buttons on Hover */}
                  <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMovePriority(cat, 'up')}
                      className="w-7 h-7 rounded-lg bg-white/90 hover:bg-gold-500 hover:text-white text-stone-800 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center shadow transition"
                      title="Move Priority Up (Appear earlier on storefront)"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === categories.length - 1}
                      onClick={() => handleMovePriority(cat, 'down')}
                      className="w-7 h-7 rounded-lg bg-white/90 hover:bg-gold-500 hover:text-white text-stone-800 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center shadow transition"
                      title="Move Priority Down"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                </div>

                {/* Info Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-serif font-bold text-base text-stone-900">{cat.name}</h4>
                    <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed">
                      {cat.description || 'No description provided'}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-[10px] px-2.5 py-1 rounded-lg bg-stone-100 text-stone-600 font-mono flex items-center gap-1">
                        <Link2 size={11} className="text-stone-400" />
                        <span>/category/{cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')}</span>
                      </span>
                    </div>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider">
                      Position {idx + 1} of {categories.length}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(cat)}
                        className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs transition flex items-center gap-1"
                      >
                        <Edit3 size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(cat)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                        title="Delete Category"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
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
