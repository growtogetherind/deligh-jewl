import { useState, useEffect, useMemo } from 'react';
import { Layers, AlertTriangle, Search, CheckCircle2, PackageCheck, AlertCircle, Plus, Minus } from 'lucide-react';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { getProducts, saveProduct, subscribeProducts } from '../../lib/firebase';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // 'all', 'low', 'out', 'sufficient'

  useEffect(() => {
    const safetyTimer = setTimeout(() => setLoading(false), 800);
    const unsub = subscribeProducts(
      (items) => {
        setProducts(items || []);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => {
      clearTimeout(safetyTimer);
      if (unsub) unsub();
    };
  }, []);

  const fetchStock = async () => {
    setLoading(true);
    try {
      const items = await getProducts();
      setProducts(items || []);
      toast.success('Inventory refreshed');
    } catch (e) {
      console.error(e);
      toast.error('Failed to refresh inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleStockUpdate = async (id, newQty) => {
    const qty = parseInt(newQty, 10);
    if (isNaN(qty) || qty < 0) return;
    try {
      await saveProduct({ stock_quantity: qty }, id);
      setProducts(prev => prev.map(p => p.id === id ? { ...p, stock_quantity: qty } : p));
      toast.success('Stock quantity updated');
    } catch (e) {
      toast.error('Failed to update stock');
    }
  };

  const adjustStock = (id, currentQty, delta) => {
    const nextQty = Math.max(0, (currentQty || 0) + delta);
    handleStockUpdate(id, nextQty);
  };

  const stats = useMemo(() => {
    const totalSKUs = products.length;
    const totalUnits = products.reduce((acc, p) => acc + (Number(p.stock_quantity) || 0), 0);
    const lowStockCount = products.filter(p => Number(p.stock_quantity) > 0 && Number(p.stock_quantity) <= 10).length;
    const outOfStockCount = products.filter(p => !p.stock_quantity || Number(p.stock_quantity) === 0).length;
    return { totalSKUs, totalUnits, lowStockCount, outOfStockCount };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = 
        (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.plating || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      const qty = Number(p.stock_quantity) || 0;
      let matchesFilter = true;
      if (stockFilter === 'low') matchesFilter = qty > 0 && qty <= 10;
      else if (stockFilter === 'out') matchesFilter = qty === 0;
      else if (stockFilter === 'sufficient') matchesFilter = qty > 10;

      return matchesSearch && matchesFilter;
    });
  }, [products, searchQuery, stockFilter]);

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200/80">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Inventory & Stock</h1>
              <p className="text-xs text-stone-500 mt-1">Real-time atelier stock telemetry, low inventory warnings, and rapid SKU updates.</p>
            </div>
            <button
              onClick={fetchStock}
              className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 border border-stone-200/80 shadow-sm transition"
            >
              Refresh Stock
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
              <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider block">Total Catalog SKUs</span>
              <span className="text-2xl font-serif font-bold text-stone-900 tabular-nums mt-1 block">{stats.totalSKUs}</span>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
              <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider block">Total Pieces on Hand</span>
              <span className="text-2xl font-serif font-bold text-gold-600 tabular-nums mt-1 block">{stats.totalUnits.toLocaleString('en-IN')}</span>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
              <span className="text-[11px] font-medium text-amber-600 uppercase tracking-wider block">Low Stock Alert (&le;10)</span>
              <span className="text-2xl font-serif font-bold text-amber-700 tabular-nums mt-1 block">{stats.lowStockCount}</span>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
              <span className="text-[11px] font-medium text-rose-600 uppercase tracking-wider block">Out of Stock (0)</span>
              <span className="text-2xl font-serif font-bold text-rose-700 tabular-nums mt-1 block">{stats.outOfStockCount}</span>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-stone-200/80 shadow-sm">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search jewellery item, category, or finish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-gold-500 transition-colors"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs font-medium">
              {[
                { id: 'all', label: 'All Items' },
                { id: 'low', label: `Low Stock (${stats.lowStockCount})` },
                { id: 'out', label: `Out of Stock (${stats.outOfStockCount})` },
                { id: 'sufficient', label: 'Sufficient' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setStockFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl transition whitespace-nowrap ${
                    stockFilter === tab.id
                      ? 'bg-stone-900 text-white font-semibold shadow-sm'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table Container */}
          {loading ? (
            <Loader text="Loading inventory records..." />
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center shadow-sm">
              <Layers className="w-8 h-8 text-stone-400 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-stone-900">No matching jewellery items</h3>
              <p className="text-xs text-stone-500 mt-1">Try adjusting your search query or filter selection.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-[11px] uppercase tracking-wider text-stone-500 border-b border-stone-200/80 bg-stone-50/70">
                    <tr>
                      <th className="p-4">Jewellery Item</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Current Stock</th>
                      <th className="p-4">Health Status</th>
                      <th className="p-4 text-right">Quick Stock Adjustment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-12 text-center text-stone-500">
                          <Package className="w-8 h-8 text-gold-500 mx-auto mb-2 opacity-60" />
                          <p className="font-semibold text-stone-800 text-sm">No Inventory Items Found</p>
                          <p className="text-xs text-stone-400 mt-1 max-w-sm mx-auto">
                            Products added to your store will appear here for stock tracking and quick inventory adjustments.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => {
                      const qty = Number(p.stock_quantity) || 0;
                      return (
                        <tr key={p.id} className="hover:bg-stone-50/60 transition-colors">
                          <td className="p-4 flex items-center gap-3">
                            <img 
                              src={p.image} 
                              alt={p.name} 
                              className="w-11 h-11 object-cover rounded-xl border border-stone-200 bg-stone-100 shrink-0" 
                              loading="lazy"
                            />
                            <div>
                              <h4 className="font-semibold text-stone-900 text-sm line-clamp-1">{p.name}</h4>
                              <span className="text-[11px] text-stone-500">{p.plating || 'Anti-Tarnish Polish'}</span>
                            </div>
                          </td>
                          <td className="p-4 font-medium text-stone-600">{p.category}</td>
                          <td className="p-4 font-serif font-bold text-stone-900 text-sm tabular-nums">
                            {qty} <span className="font-sans text-xs font-normal text-stone-400">units</span>
                          </td>
                          <td className="p-4">
                            {qty === 0 ? (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full">
                                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                                Out of Stock
                              </span>
                            ) : qty <= 10 ? (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                                Low Stock ({qty})
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Healthy
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            <div className="inline-flex items-center gap-1.5 justify-end">
                              <button
                                onClick={() => adjustStock(p.id, qty, -1)}
                                className="w-7 h-7 rounded-lg bg-stone-100 border border-stone-200 hover:bg-stone-200 flex items-center justify-center text-stone-600 hover:text-stone-900 transition"
                                title="Decrease by 1"
                                aria-label="Decrease stock"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <input
                                type="number"
                                key={`${p.id}-${qty}`}
                                defaultValue={qty}
                                onBlur={(e) => handleStockUpdate(p.id, e.target.value)}
                                className="w-16 px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-center text-stone-900 font-mono tabular-nums text-xs focus:outline-none focus:border-gold-500 shadow-sm transition-colors"
                              />
                              <button
                                onClick={() => adjustStock(p.id, qty, 1)}
                                className="w-7 h-7 rounded-lg bg-stone-100 border border-stone-200 hover:bg-stone-200 flex items-center justify-center text-stone-600 hover:text-stone-900 transition"
                                title="Increase by 1"
                                aria-label="Increase stock"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
