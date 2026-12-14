// src/pages/Admin/Products.jsx
// Catalog management — Light Luxury Theme

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Edit, ShieldCheck, Sparkles, Search, X, Save, UploadCloud, Loader2 } from 'lucide-react';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { getProducts, deleteProduct, saveProduct, normalizeProduct, subscribeProducts, subscribeCategories } from '../../lib/firebase';
import { uploadToCloudinary } from '../../lib/cloudinary';
import { formatINR } from '../../lib/utils';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['Earrings', 'Necklaces', 'Bangles', 'Bracelets', 'Rings']);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingEditImage, setUploadingEditImage] = useState(false);
  const [uploadEditProgress, setUploadEditProgress] = useState(0);

  useEffect(() => {
    const safetyTimer = setTimeout(() => setLoading(false), 800);
    const unsub = subscribeProducts(
      (items) => {
        setProducts(items || []);
        setLoading(false);
      },
      () => setLoading(false)
    );

    const unsubCats = subscribeCategories((cats) => {
      if (cats && cats.length > 0) {
        const names = cats.filter(c => c.is_active !== false).map(c => c.name);
        if (names.length > 0) setCategories(names);
      }
    });

    return () => {
      clearTimeout(safetyTimer);
      if (unsub) unsub();
      if (unsubCats) unsubCats();
    };
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this jewellery piece?")) return;
    try {
      await deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
      toast.success("Product removed from catalog");
    } catch (e) {
      toast.error("Failed to delete product");
    }
  };

  const openEditModal = (product) => {
    let initialAttrs = [];
    if (Array.isArray(product.attributes)) {
      initialAttrs = product.attributes.map(a => ({ name: a.name || '', value: a.value || '' }));
    } else if (product.attributes && typeof product.attributes === 'object') {
      initialAttrs = Object.entries(product.attributes).map(([name, value]) => ({ name, value: String(value) }));
    }

    setEditingProduct({
      id: product.id,
      name: product.name || '',
      price: product.price || 0,
      compare_at_price: product.compare_at_price || 0,
      category: product.category || 'Earrings',
      sub_category: product.sub_category || '',
      plating: product.plating || 'Anti-Tarnish Luxe Gold Polish',
      material: product.material || '316L Surgical Stainless Steel',
      stones: product.stones || 'Sparkling Austrian CZ',
      sizes: Array.isArray(product.sizes) ? product.sizes.join(', ') : (Array.isArray(product.ring_sizes) ? product.ring_sizes.join(', ') : ''),
      attributes: initialAttrs,
      stock_quantity: product.stock_quantity ?? 50,
      image: product.image || '',
      images: Array.isArray(product.images) && product.images.length > 0 ? product.images : (product.image ? [product.image] : []),
      description: product.description || '',
      anti_tarnish: product.anti_tarnish !== false,
      waterproof: product.waterproof !== false
    });
  };

  const handleAddEditAttribute = (presetName = '', presetValue = '') => {
    setEditingProduct(prev => ({
      ...prev,
      attributes: [...(prev.attributes || []), { name: presetName, value: presetValue }]
    }));
  };

  const handleRemoveEditAttribute = (index) => {
    setEditingProduct(prev => ({
      ...prev,
      attributes: (prev.attributes || []).filter((_, i) => i !== index)
    }));
  };

  const handleEditAttributeChange = (index, field, value) => {
    setEditingProduct(prev => {
      const nextAttrs = [...(prev.attributes || [])];
      nextAttrs[index] = { ...nextAttrs[index], [field]: value };
      return { ...prev, attributes: nextAttrs };
    });
  };

  const handleEditImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingEditImage(true);
    setUploadEditProgress(0);
    const toastId = toast.loading('Uploading photo to Cloudinary...');

    try {
      const res = await uploadToCloudinary(file, {
        folder: 'jewellery',
        onProgress: (p) => setUploadEditProgress(p)
      });

      if (res.error) {
        toast.error(`Upload failed: ${res.error}`, { id: toastId });
      } else if (res.secureUrl || res.url) {
        const finalUrl = res.secureUrl || res.url;
        setEditingProduct(prev => ({ ...prev, image: finalUrl }));
        toast.success('Photo uploaded to Cloudinary! ✨', { id: toastId });
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to upload image.', { id: toastId });
    } finally {
      setUploadingEditImage(false);
      setUploadEditProgress(0);
    }
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    if (!editingProduct.name || !editingProduct.price) {
      toast.error('Title and price are required.');
      return;
    }

    setSaving(true);
    try {
      const cleanAttrs = (editingProduct.attributes || []).filter(a => a.name.trim() !== '');
      const parsedSizes = editingProduct.sizes ? editingProduct.sizes.split(',').map(s => s.trim()).filter(Boolean) : [];

      const payload = {
        name: editingProduct.name,
        price: Number(editingProduct.price),
        compare_at_price: Number(editingProduct.compare_at_price || 0),
        category: editingProduct.category,
        sub_category: editingProduct.sub_category,
        plating: editingProduct.plating,
        material: editingProduct.material,
        stones: editingProduct.stones,
        stock_quantity: Number(editingProduct.stock_quantity || 0),
        sizes: parsedSizes,
        ring_sizes: editingProduct.category === 'Rings' ? parsedSizes : [],
        bangle_sizes: editingProduct.category === 'Bangles' ? parsedSizes : [],
        attributes: cleanAttrs,
        image: editingProduct.image,
        images: Array.isArray(editingProduct.images) && editingProduct.images.length > 0 
          ? (editingProduct.images.includes(editingProduct.image) ? editingProduct.images : [editingProduct.image, ...editingProduct.images])
          : (editingProduct.image ? [editingProduct.image] : []),
        description: editingProduct.description,
        anti_tarnish: editingProduct.anti_tarnish,
        waterproof: editingProduct.waterproof
      };

      await saveProduct(payload, editingProduct.id);
      
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...payload } : p));
      toast.success('Product updated successfully! ✨');
      setEditingProduct(null);
    } catch (err) {
      console.error("Failed to update product:", err);
      toast.error("Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200/80">
            <div>
              <span className="text-xs text-gold-700 font-semibold tracking-widest uppercase">Catalog Management</span>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1">Jewellery Pieces ({products.length})</h1>
            </div>
            <Link
              to="/admin/quick-add"
              className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-bold text-xs transition shadow-sm flex items-center gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </Link>
          </div>

          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search products by title or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200/80 focus:outline-none focus:border-gold-500 text-stone-900 shadow-sm"
            />
          </div>

          {loading ? (
            <Loader text="Loading catalog..." />
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-[11px] uppercase tracking-wider text-stone-500 border-b border-stone-200/80 bg-stone-50/70">
                    <tr>
                      <th className="p-4">Jewellery Item</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Plating & Polish</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-12 text-center text-stone-500">
                          <Sparkles className="w-8 h-8 text-gold-500 mx-auto mb-2 opacity-60" />
                          <p className="font-semibold text-stone-800 text-sm">No Jewellery Items in Catalog</p>
                          <p className="text-xs text-stone-400 mt-1 max-w-sm mx-auto">
                            Your store catalog is clean and ready. Add new pieces with the "Add New Product" button above, or import your client's Excel sheet.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filtered.map((item) => (
                        <tr key={item.id} className="hover:bg-stone-50/60 transition-colors">
                          <td className="p-4 flex items-center gap-3">
                            <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-xl border border-stone-200/80 shrink-0 bg-[#FAF7F2]" />
                            <div>
                              <h4 className="font-bold text-stone-900 line-clamp-1">{item.name}</h4>
                              <p className="text-[10px] text-stone-400 font-mono">ID: {item.id}</p>
                            </div>
                          </td>
                          <td className="p-4 font-medium text-stone-900 capitalize">{item.category}</td>
                          <td className="p-4">
                            <span className="text-[11px] text-gold-700 font-semibold block">{item.plating || 'Anti-Tarnish Polish'}</span>
                            <span className="text-[10px] text-stone-500">{item.material || 'Skin-Safe Brass / Alloy'}</span>
                          </td>
                          <td className="p-4 font-bold text-stone-900 font-serif tabular-nums">{formatINR(item.price)}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              item.stock_quantity > 10 
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              {item.stock_quantity || 15} in stock
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openEditModal(item)}
                                className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition"
                                title="Edit Product"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(item.id)}
                                className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                title="Delete Product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white border border-stone-200/80 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200/80">
              <div>
                <h3 className="font-serif font-bold text-xl text-stone-900">Edit Jewellery Piece</h3>
                <p className="text-xs text-stone-500 mt-0.5">ID: {editingProduct.id}</p>
              </div>
              <button 
                onClick={() => setEditingProduct(null)} 
                className="text-stone-400 hover:text-stone-700 p-1.5 rounded-lg hover:bg-stone-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSave} className="space-y-4 mt-6 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Compare at / MRP (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.compare_at_price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, compare_at_price: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Category *</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    value={editingProduct.stock_quantity}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock_quantity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Plating & Polish</label>
                  <input
                    type="text"
                    value={editingProduct.plating}
                    onChange={(e) => setEditingProduct({ ...editingProduct, plating: e.target.value })}
                    placeholder="e.g. Anti-Tarnish Luxe Gold Polish"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Material Base</label>
                  <input
                    type="text"
                    value={editingProduct.material}
                    onChange={(e) => setEditingProduct({ ...editingProduct, material: e.target.value })}
                    placeholder="e.g. 316L Surgical Stainless Steel"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Stones & Crystals</label>
                  <input
                    type="text"
                    value={editingProduct.stones || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stones: e.target.value })}
                    placeholder="e.g. AAA+ Austrian CZ / Kundan"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Sizes / Dimensions</label>
                  <input
                    type="text"
                    value={editingProduct.sizes || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sizes: e.target.value })}
                    placeholder="e.g. 2.4, 2.6, 2.8 or 16 inch, 18 inch"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none"
                  />
                </div>
              </div>

              {/* Custom Attributes in Edit Modal */}
              <div className="pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between pb-2">
                  <div>
                    <label className="font-bold text-stone-800 block text-xs uppercase tracking-wider">
                      Custom Product Attributes
                    </label>
                    <span className="text-[10px] text-stone-400">Add specifications like Color, Weight, Chain Length, Closure</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddEditAttribute()}
                    className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-bold text-[10px] flex items-center gap-1 transition"
                  >
                    <Plus size={12} /> Add Attribute
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  <span className="text-[9px] text-stone-400 font-semibold uppercase">Presets:</span>
                  {[
                    { name: 'Color', value: 'Luxe Yellow Gold' },
                    { name: 'Weight', value: '12 grams' },
                    { name: 'Closure Type', value: 'Lobster Clasp' },
                    { name: 'Occasion', value: 'Festive & Daily Wear' }
                  ].map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAddEditAttribute(p.name, p.value)}
                      className="px-2 py-0.5 rounded bg-stone-100 hover:bg-stone-200 text-stone-600 text-[10px] transition"
                    >
                      + {p.name}
                    </button>
                  ))}
                </div>

                {(editingProduct.attributes || []).length > 0 && (
                  <div className="space-y-2 mb-2">
                    {editingProduct.attributes.map((attr, index) => (
                      <div key={index} className="flex items-center gap-2 bg-stone-50 p-2 rounded-xl border border-stone-200">
                        <input
                          type="text"
                          placeholder="Name (e.g. Color)"
                          value={attr.name}
                          onChange={(e) => handleEditAttributeChange(index, 'name', e.target.value)}
                          className="w-1/3 text-xs px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 font-semibold focus:border-gold-500 outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Value (e.g. Rose Gold)"
                          value={attr.value}
                          onChange={(e) => handleEditAttributeChange(index, 'value', e.target.value)}
                          className="flex-1 text-xs px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 focus:border-gold-500 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveEditAttribute(index)}
                          className="p-1.5 text-stone-400 hover:text-rose-600 transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Product Photo</label>

                {/* Cloudinary Upload for Edit Modal */}
                <div className="mb-2">
                  <label className={`flex items-center gap-3 border-2 border-dashed rounded-xl p-3 cursor-pointer transition-all ${
                    uploadingEditImage ? 'bg-gold-50/50 border-gold-300' : 'bg-stone-50 border-stone-200 hover:border-gold-500 hover:bg-stone-100/60'
                  }`}>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingEditImage}
                      onChange={handleEditImageUpload}
                      className="hidden"
                    />
                    {uploadingEditImage ? (
                      <div className="flex items-center gap-2 py-1 text-stone-600 text-xs">
                        <Loader2 className="w-4 h-4 animate-spin text-gold-600 shrink-0" />
                        <span>Uploading... {uploadEditProgress}%</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gold-100 text-gold-800 flex items-center justify-center shrink-0">
                          <UploadCloud className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-stone-800">Upload replacement photo</p>
                          <p className="text-[10px] text-stone-400">JPG, PNG, WEBP • Direct to Cloudinary</p>
                        </div>
                      </div>
                    )}
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="url"
                    value={editingProduct.image}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none font-mono text-xs"
                  />
                  {editingProduct.image && (
                    <div className="w-10 h-10 rounded-xl border border-stone-200 overflow-hidden bg-stone-50 shrink-0 shadow-sm">
                      <img 
                        src={editingProduct.image} 
                        alt="Preview" 
                        className="w-full h-full object-cover" 
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:border-gold-500 outline-none leading-relaxed"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.anti_tarnish}
                    onChange={(e) => setEditingProduct({ ...editingProduct, anti_tarnish: e.target.checked })}
                    className="rounded text-gold-600 focus:ring-gold-500"
                  />
                  <span className="font-semibold text-stone-700">Anti-Tarnish Guaranteed</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.waterproof}
                    onChange={(e) => setEditingProduct({ ...editingProduct, waterproof: e.target.checked })}
                    className="rounded text-gold-600 focus:ring-gold-500"
                  />
                  <span className="font-semibold text-stone-700">100% Waterproof / Sweat-proof</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4 border-t border-stone-200/80">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 py-2.5 rounded-xl bg-stone-100 text-stone-700 font-bold hover:bg-stone-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-bold transition flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
