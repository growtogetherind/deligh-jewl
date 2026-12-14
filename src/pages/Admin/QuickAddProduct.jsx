// src/pages/Admin/QuickAddProduct.jsx
// Add New Jewellery Piece with Multi-Image Studio & Cloudinary Upload — Light Luxury Theme

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Sparkles, Save, ArrowLeft, ShieldCheck, Image as ImageIcon, Plus, Trash2, 
  Tag, UploadCloud, Loader2, Star, CheckCircle2, AlertCircle, Eye, X, MoveUp
} from 'lucide-react';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { saveProduct, subscribeCategories } from '../../lib/firebase';
import { uploadToCloudinary } from '../../lib/cloudinary';
import { formatINR } from '../../lib/utils';
import toast from 'react-hot-toast';

const DEFAULT_CATEGORY_OPTIONS = [
  'Earrings', 
  'Necklaces', 
  'Bangles', 
  'Bracelets', 
  'Rings',
  'Bridal Sets',
  'Pendants',
  'Anklets'
];

export default function AdminQuickAdd() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState(DEFAULT_CATEGORY_OPTIONS);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: 'Earrings',
    sub_category: '',
    price: '',
    compare_at_price: '',
    stock_quantity: 50,
    material: '316L Surgical Stainless Steel',
    plating: 'Anti-Tarnish 18K Luxe Gold Polish',
    stones: 'Sparkling Austrian CZ Diamonds',
    sizes: '',
    anti_tarnish: true,
    waterproof: true,
    hypoallergenic: true,
    warranty: 'Lifetime Anti-Tarnish Polish Guarantee',
    description: '',
    tags: 'anti-tarnish, luxury, daily wear',
    is_featured: true,
    is_new: true,
    is_bestseller: true
  });

  // Multi-Image Gallery State
  const [images, setImages] = useState([]);
  const [urlInput, setUrlInput] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0, percent: 0 });

  // Custom attributes (e.g. Weight, Closure, Length)
  const [customAttributes, setCustomAttributes] = useState([
    { name: 'Finish', value: '18K High-Mirror Gloss' },
    { name: 'Water Resistance', value: '100% Shower & Perfume Safe' }
  ]);

  // Live Categories from Firestore
  useEffect(() => {
    const unsub = subscribeCategories((cats) => {
      if (cats && cats.length > 0) {
        const names = cats.filter(c => c.is_active !== false).map(c => c.name);
        if (names.length > 0) {
          setCategoryOptions(names);
        }
      }
    });
    return () => { if (unsub) unsub(); };
  }, []);

  // Handle Multi-file upload to Cloudinary
  const handleMultiFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingImages(true);
    setUploadProgress({ current: 0, total: files.length, percent: 0 });
    const toastId = toast.loading(`Uploading ${files.length} photo(s) to Cloudinary...`);

    const newUploadedUrls = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadProgress({
        current: i + 1,
        total: files.length,
        percent: Math.round(((i) / files.length) * 100)
      });

      try {
        const res = await uploadToCloudinary(file, { folder: 'jewellery' });
        if (res.secureUrl || res.url) {
          newUploadedUrls.push(res.secureUrl || res.url);
        } else if (res.error) {
          toast.error(`Error uploading ${file.name}: ${res.error}`);
        }
      } catch (err) {
        console.error("Cloudinary upload error:", err);
      }
    }

    setUploadingImages(false);
    setUploadProgress({ current: files.length, total: files.length, percent: 100 });

    if (newUploadedUrls.length > 0) {
      setImages(prev => [...prev, ...newUploadedUrls]);
      toast.success(`Successfully uploaded ${newUploadedUrls.length} photo(s)! ✨`, { id: toastId });
    } else {
      toast.error('Could not upload photos. Please check file format or try again.', { id: toastId });
    }

    // Reset file input
    e.target.value = '';
  };

  // Add image by URL
  const handleAddImageUrl = (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setImages(prev => [...prev, urlInput.trim()]);
    setUrlInput('');
    toast.success('Image URL added to gallery');
  };

  // Remove single image
  const handleRemoveImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    toast.success('Photo removed');
  };

  // Set image as Cover (make it first element in array)
  const handleSetCover = (index) => {
    if (index === 0) return;
    setImages(prev => {
      const copy = [...prev];
      const [target] = copy.splice(index, 1);
      copy.unshift(target);
      return copy;
    });
    toast.success('Cover photo updated ✨');
  };

  // Custom attributes handlers
  const handleAddAttribute = () => {
    setCustomAttributes(prev => [...prev, { name: '', value: '' }]);
  };

  const handleAttributeChange = (index, field, val) => {
    setCustomAttributes(prev => {
      const copy = [...prev];
      copy[index][field] = val;
      return copy;
    });
  };

  const handleRemoveAttribute = (index) => {
    setCustomAttributes(prev => prev.filter((_, i) => i !== index));
  };

  // Submit product to Firestore
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Please enter a product title');
      return;
    }

    const priceNum = Number(formData.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error('Please enter a valid selling price');
      return;
    }

    if (images.length === 0) {
      toast.error('Please upload at least 1 product photo');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Publishing jewellery piece to live store...');

    try {
      const cleanAttrs = customAttributes.filter(a => a.name.trim() !== '');
      const parsedSizes = formData.sizes 
        ? formData.sizes.split(',').map(s => s.trim()).filter(Boolean) 
        : [];

      const comparePrice = Number(formData.compare_at_price) || Math.round(priceNum * 1.8);

      const payload = {
        name: formData.name.trim(),
        price: priceNum,
        compare_at_price: comparePrice,
        category: formData.category,
        sub_category: formData.sub_category.trim(),
        material: formData.material.trim(),
        plating: formData.plating.trim(),
        stones: formData.stones.trim(),
        anti_tarnish: Boolean(formData.anti_tarnish),
        waterproof: Boolean(formData.waterproof),
        hypoallergenic: Boolean(formData.hypoallergenic),
        warranty: formData.warranty.trim(),
        stock_quantity: Number(formData.stock_quantity || 50),
        sizes: parsedSizes,
        ring_sizes: formData.category.toLowerCase().includes('ring') 
          ? (parsedSizes.length ? parsedSizes : ['12', '14', '16', '18']) 
          : [],
        bangle_sizes: formData.category.toLowerCase().includes('bangle') 
          ? (parsedSizes.length ? parsedSizes : ['2.4', '2.6', '2.8']) 
          : [],
        attributes: cleanAttrs,
        // Multi-image array saved cleanly
        images: images,
        image: images[0] || '',
        description: formData.description.trim() || `${formData.name} crafted in luxury anti-tarnish finish. Waterproof, skin-safe, and handcrafted for daily elegance.`,
        tags: formData.tags 
          ? formData.tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean) 
          : ['anti-tarnish', 'luxury'],
        is_featured: Boolean(formData.is_featured),
        is_new: Boolean(formData.is_new),
        is_bestseller: Boolean(formData.is_bestseller)
      };

      await saveProduct(payload);
      toast.success('Product published to live storefront! ✨', { id: toastId });
      navigate('/admin/products');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save product: ' + (err.message || 'Please retry'), { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const discountCalc = formData.price && formData.compare_at_price && Number(formData.compare_at_price) > Number(formData.price)
    ? Math.round(((Number(formData.compare_at_price) - Number(formData.price)) / Number(formData.compare_at_price)) * 100)
    : null;

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200/80">
            <div>
              <button
                onClick={() => navigate('/admin/products')}
                className="text-xs text-stone-500 hover:text-stone-900 flex items-center gap-1.5 mb-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to All Products</span>
              </button>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">Add New Jewellery Piece</h1>
              <p className="text-xs text-stone-500 mt-1">
                Upload multiple photography angles, set luxury materials, pricing, and publish live to your storefront.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/admin/products"
                className="px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:text-stone-950 font-semibold text-xs transition"
              >
                Cancel
              </Link>
              <button
                onClick={handleSubmit}
                disabled={loading || uploadingImages}
                className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-bold text-xs transition shadow-md flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Publish to Store</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">

            {/* 1. MULTI-IMAGE PHOTOGRAPHY STUDIO */}
            <div className="bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-stone-100">
                <div>
                  <h2 className="text-base font-serif font-bold text-stone-900 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-gold-600" />
                    <span>Multi-Angle Product Photography Studio</span>
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Upload multiple images for this piece (main front angle, closeup detail, macro polish, on-model look).
                  </p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gold-50 text-gold-800 border border-gold-200 self-start sm:self-auto">
                  {images.length} {images.length === 1 ? 'Photo' : 'Photos'} Added
                </span>
              </div>

              {/* Drag & Drop Multi-file Uploader */}
              <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 sm:p-8 cursor-pointer transition-all ${
                uploadingImages 
                  ? 'bg-gold-50/50 border-gold-300' 
                  : 'bg-[#FAF8F5] border-stone-300/80 hover:border-gold-500 hover:bg-stone-50'
              }`}>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  disabled={uploadingImages}
                  onChange={handleMultiFileUpload}
                  className="hidden"
                />

                {uploadingImages ? (
                  <div className="flex flex-col items-center gap-3 py-2 text-stone-600">
                    <Loader2 className="w-8 h-8 animate-spin text-gold-600" />
                    <div className="text-center">
                      <p className="text-xs font-bold text-stone-900">
                        Uploading {uploadProgress.current} of {uploadProgress.total} photos to Cloudinary...
                      </p>
                      <p className="text-[11px] text-stone-500 mt-0.5">Auto-optimizing web resolution & anti-tarnish shine</p>
                    </div>
                    <div className="w-48 h-2 bg-stone-200 rounded-full overflow-hidden mt-1">
                      <div 
                        className="h-full bg-gold-600 transition-all duration-300"
                        style={{ width: `${uploadProgress.percent}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-gold-100 text-gold-800 flex items-center justify-center mb-1">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-stone-900">
                      Click or drag photos here to upload multiple images at once
                    </p>
                    <p className="text-xs text-stone-500">
                      Select 2, 4, or more pictures • JPG, PNG, WEBP supported • Direct Cloudinary sync
                    </p>
                  </div>
                )}
              </label>

              {/* URL Fallback Bar */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="url"
                  placeholder="Or paste an image URL here (e.g. https://res.cloudinary.com/...)..."
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-gold-500"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs transition"
                >
                  Add URL
                </button>
              </div>

              {/* Gallery Grid of Uploaded Images */}
              {images.length > 0 && (
                <div className="pt-4 border-t border-stone-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-stone-700">Uploaded Photo Gallery:</span>
                    <span className="text-[11px] text-stone-400">First image is the storefront Cover Photo</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                    {images.map((imgUrl, idx) => (
                      <div 
                        key={idx}
                        className={`group relative aspect-square rounded-xl overflow-hidden border-2 bg-stone-50 shadow-sm transition-all ${
                          idx === 0 ? 'border-gold-500 ring-2 ring-gold-200' : 'border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <img 
                          src={imgUrl} 
                          alt={`Product view ${idx + 1}`} 
                          className="w-full h-full object-cover"
                        />

                        {/* Top Badge: Cover or Index */}
                        <div className="absolute top-1.5 left-1.5 z-10">
                          {idx === 0 ? (
                            <span className="px-2 py-0.5 rounded-md bg-stone-900 text-gold-400 text-[10px] font-bold flex items-center gap-1 shadow">
                              <Star className="w-2.5 h-2.5 fill-gold-400" />
                              <span>Cover</span>
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-mono">
                              #{idx + 1}
                            </span>
                          )}
                        </div>

                        {/* Hover Overlay Controls */}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                          {idx !== 0 && (
                            <button
                              type="button"
                              onClick={() => handleSetCover(idx)}
                              className="p-1.5 rounded-lg bg-white/90 text-stone-900 hover:bg-gold-500 hover:text-white transition shadow text-[10px] font-semibold flex items-center gap-1"
                              title="Make this photo the Cover"
                            >
                              <Star className="w-3 h-3" />
                              <span className="hidden sm:inline">Set Cover</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition shadow"
                            title="Delete photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 2. CORE DETAILS & PRICING */}
            <div className="bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 space-y-6 shadow-sm">
              <h2 className="text-base font-serif font-bold text-stone-900 pb-3 border-b border-stone-100 flex items-center gap-2">
                <Tag className="w-4 h-4 text-gold-600" />
                <span>Product Identity & Pricing</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">Product Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Royal Emerald Polki Choker Necklace Set"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm cursor-pointer"
                  >
                    {categoryOptions.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">Sub-Style / Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. Choker, Jhumkas, Solitaire"
                    value={formData.sub_category}
                    onChange={(e) => setFormData({ ...formData, sub_category: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="499"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm font-mono font-semibold"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">MRP / Strike-off (₹)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="999"
                    value={formData.compare_at_price}
                    onChange={(e) => setFormData({ ...formData, compare_at_price: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm font-mono"
                  />
                  {discountCalc && (
                    <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">
                      Save {discountCalc}% off MRP
                    </span>
                  )}
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">Stock Available</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="50"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: Number(e.target.value) })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm font-mono text-center"
                  />
                </div>
              </div>
            </div>

            {/* 3. MATERIAL & CRAFTSMANSHIP */}
            <div className="bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 space-y-6 shadow-sm">
              <h2 className="text-base font-serif font-bold text-stone-900 pb-3 border-b border-stone-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-gold-600" />
                <span>Materials & Anti-Tarnish Assurance</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">Base Material</label>
                  <input
                    type="text"
                    value={formData.material}
                    onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">Plating / Polish</label>
                  <input
                    type="text"
                    value={formData.plating}
                    onChange={(e) => setFormData({ ...formData, plating: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">Stones / Embellishment</label>
                  <input
                    type="text"
                    value={formData.stones}
                    onChange={(e) => setFormData({ ...formData, stones: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                  />
                </div>
              </div>

              {/* Trust Features Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200/80">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.anti_tarnish}
                    onChange={(e) => setFormData({ ...formData, anti_tarnish: e.target.checked })}
                    className="rounded text-gold-600 focus:ring-gold-500 w-4 h-4"
                  />
                  <div>
                    <span className="font-semibold text-stone-800 text-xs block">Anti-Tarnish Polish</span>
                    <span className="text-[10px] text-stone-500">Won't turn black or fade</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.waterproof}
                    onChange={(e) => setFormData({ ...formData, waterproof: e.target.checked })}
                    className="rounded text-gold-600 focus:ring-gold-500 w-4 h-4"
                  />
                  <div>
                    <span className="font-semibold text-stone-800 text-xs block">Waterproof & Sweatproof</span>
                    <span className="text-[10px] text-stone-500">Wear in shower or gym</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.hypoallergenic}
                    onChange={(e) => setFormData({ ...formData, hypoallergenic: e.target.checked })}
                    className="rounded text-gold-600 focus:ring-gold-500 w-4 h-4"
                  />
                  <div>
                    <span className="font-semibold text-stone-800 text-xs block">Hypoallergenic (Skin-Safe)</span>
                    <span className="text-[10px] text-stone-500">Nickel & Lead free</span>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">Available Sizes (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. 12, 14, 16 or 2.4, 2.6, 2.8 or Free Size"
                    value={formData.sizes}
                    onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1 text-xs">Warranty Promise</label>
                  <input
                    type="text"
                    value={formData.warranty}
                    onChange={(e) => setFormData({ ...formData, warranty: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                  />
                </div>
              </div>
            </div>

            {/* 4. SPECIFICATIONS & DESCRIPTION */}
            <div className="bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <h2 className="text-base font-serif font-bold text-stone-900">Specifications & Care Notes</h2>
                <button
                  type="button"
                  onClick={handleAddAttribute}
                  className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-gold-50 text-stone-800 hover:text-gold-900 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Spec Row</span>
                </button>
              </div>

              {/* Dynamic Specifications Rows */}
              {customAttributes.map((attr, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="Property (e.g. Closure Type, Weight)"
                    value={attr.name}
                    onChange={(e) => handleAttributeChange(idx, 'name', e.target.value)}
                    className="w-1/3 text-xs px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500"
                  />
                  <input
                    type="text"
                    placeholder="Value (e.g. Lobster Clasp, 18 grams)"
                    value={attr.value}
                    onChange={(e) => handleAttributeChange(idx, 'value', e.target.value)}
                    className="flex-1 text-xs px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveAttribute(idx)}
                    className="p-2 text-stone-400 hover:text-rose-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <div>
                <label className="font-semibold text-stone-700 block mb-1 text-xs">Editorial Description & Story</label>
                <textarea
                  rows={4}
                  placeholder="Describe the craftsmanship, styling inspiration, occasion recommendations, and package details..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm leading-relaxed"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1 text-xs">Search Keywords & Tags (Comma separated)</label>
                <input
                  type="text"
                  placeholder="anti-tarnish, solitaire, earrings, waterproof, bridal, gift"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm font-mono text-[11px]"
                />
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="flex items-center justify-between pt-4 pb-12">
              <Link
                to="/admin/products"
                className="px-5 py-2.5 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-semibold transition"
              >
                Back to Catalog
              </Link>

              <button
                type="submit"
                disabled={loading || uploadingImages}
                className="px-8 py-3.5 rounded-xl bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-bold text-xs transition shadow-lg flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Publish Jewellery Piece</span>
              </button>
            </div>

          </form>

        </div>
      </main>
    </div>
  );
}
