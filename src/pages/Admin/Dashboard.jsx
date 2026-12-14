// src/pages/Admin/Dashboard.jsx
// Overview analytics and telemetry command center — Light Luxury Theme

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, ShoppingBag, Package, Users, DollarSign, 
  Sparkles, ShieldCheck, ArrowRight, Clock, CheckCircle2,
  Image as ImageIcon, Grid, Tag, Gift
} from 'lucide-react';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { subscribeAllOrders, subscribeProducts } from '../../lib/firebase';
import { formatINR } from '../../lib/utils';
import { generateInvoice } from '../../lib/invoiceGenerator';
import Loader from '../../components/ui/Loader';

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ordersLoaded = false;
    let productsLoaded = false;

    const finishLoading = () => {
      if (ordersLoaded && productsLoaded) {
        setLoading(false);
      }
    };

    // Fast fallback guard (max 800ms) so telemetry never hangs
    const safetyTimer = setTimeout(() => {
      setLoading(false);
    }, 800);

    const unsubOrders = subscribeAllOrders(
      (orderList) => {
        setOrders(orderList || []);
        ordersLoaded = true;
        finishLoading();
      },
      () => {
        ordersLoaded = true;
        finishLoading();
      }
    );

    const unsubProducts = subscribeProducts(
      (productList) => {
        setProducts(productList || []);
        productsLoaded = true;
        finishLoading();
      },
      () => {
        productsLoaded = true;
        finishLoading();
      }
    );

    return () => {
      clearTimeout(safetyTimer);
      if (unsubOrders) unsubOrders();
      if (unsubProducts) unsubProducts();
    };
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const prepaidCount = orders.filter(o => o.payment_method === 'prepaid' || o.payment_method === 'online' || o.payment_method === 'razorpay').length;
  const codCount = orders.filter(o => o.payment_method === 'cod').length;

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200/80">
            <div>
              <span className="text-xs text-gold-700 font-semibold tracking-widest uppercase">Overview Analytics</span>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1">Store Dashboard</h1>
            </div>
            <Link
              to="/admin/quick-add"
              className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-bold text-xs transition shadow-sm flex items-center gap-2 self-start sm:self-auto"
            >
              <Sparkles className="w-4 h-4" />
              <span>Add New Jewellery Piece</span>
            </Link>
          </div>

          {loading ? (
            <Loader text="Loading administrative telemetry..." />
          ) : (
            <>
              {/* Stat Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-sm">
                  <div className="flex items-center justify-between text-stone-500 mb-3">
                    <span className="text-xs font-semibold">Total Revenue</span>
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900 tabular-nums">{formatINR(totalRevenue)}</h3>
                  <p className="text-[11px] text-emerald-700 mt-1 font-medium">3% GST included (HSN 7117)</p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-sm">
                  <div className="flex items-center justify-between text-stone-500 mb-3">
                    <span className="text-xs font-semibold">Total Orders</span>
                    <Package className="w-4 h-4 text-gold-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900 tabular-nums">{orders.length}</h3>
                  <p className="text-[11px] text-stone-500 mt-1">{prepaidCount} Prepaid • {codCount} COD</p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-sm">
                  <div className="flex items-center justify-between text-stone-500 mb-3">
                    <span className="text-xs font-semibold">Live Catalog Items</span>
                    <ShoppingBag className="w-4 h-4 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900 tabular-nums">{products.length}</h3>
                  <p className="text-[11px] text-stone-500 mt-1">Active in storefront</p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-sm">
                  <div className="flex items-center justify-between text-stone-500 mb-3">
                    <span className="text-xs font-semibold">Anti-Tarnish Ratio</span>
                    <ShieldCheck className="w-4 h-4 text-gold-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900 tabular-nums">
                    {Math.round((products.filter(p => p.anti_tarnish).length / (products.length || 1)) * 100)}%
                  </h3>
                  <p className="text-[11px] text-gold-700 mt-1 font-medium">Premium Protective Finish</p>
                </div>
              </div>

              {/* Management Shortcuts Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Link
                  to="/admin/carousel"
                  className="p-4 rounded-xl bg-white border border-stone-200/80 hover:border-gold-400 hover:shadow-sm transition-all flex items-center gap-3 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-gold-50 border border-gold-200/60 flex items-center justify-center text-gold-700 group-hover:scale-110 transition-transform">
                    <ImageIcon size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-stone-900">Hero Banners</h4>
                    <p className="text-[10px] text-stone-500">Slider & ads</p>
                  </div>
                </Link>

                <Link
                  to="/admin/categories"
                  className="p-4 rounded-xl bg-white border border-stone-200/80 hover:border-gold-400 hover:shadow-sm transition-all flex items-center gap-3 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-gold-50 border border-gold-200/60 flex items-center justify-center text-gold-700 group-hover:scale-110 transition-transform">
                    <Grid size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-stone-900">Categories</h4>
                    <p className="text-[10px] text-stone-500">Navigation</p>
                  </div>
                </Link>

                <Link
                  to="/admin/customers"
                  className="p-4 rounded-xl bg-white border border-stone-200/80 hover:border-gold-400 hover:shadow-sm transition-all flex items-center gap-3 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-gold-50 border border-gold-200/60 flex items-center justify-center text-gold-700 group-hover:scale-110 transition-transform">
                    <Users size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-stone-900">Customer CRM</h4>
                    <p className="text-[10px] text-stone-500">Profiles & spend</p>
                  </div>
                </Link>

                <Link
                  to="/admin/offers"
                  className="p-4 rounded-xl bg-white border border-stone-200/80 hover:border-gold-400 hover:shadow-sm transition-all flex items-center gap-3 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-gold-50 border border-gold-200/60 flex items-center justify-center text-gold-700 group-hover:scale-110 transition-transform">
                    <Gift size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-stone-900">Festive Offers</h4>
                    <p className="text-[10px] text-stone-500">Promotions</p>
                  </div>
                </Link>
              </div>

              {/* Recent Orders Table */}
              <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6">
                <div className="flex items-center justify-between pb-4 border-b border-stone-100 mb-4">
                  <h3 className="text-base font-serif font-bold text-stone-900">Recent Customer Orders</h3>
                  <Link to="/admin/orders" className="text-xs text-gold-700 font-semibold hover:underline">
                    View All Orders
                  </Link>
                </div>

                {orders.length === 0 ? (
                  <p className="text-xs text-stone-400 py-6 text-center">No orders recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="text-[11px] uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
                        <tr>
                          <th className="pb-3">Order ID</th>
                          <th className="pb-3">Customer</th>
                          <th className="pb-3">Payment</th>
                          <th className="pb-3">Total Amount</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3 text-right">Invoice</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 text-stone-700">
                        {orders.slice(0, 6).map((ord) => (
                          <tr key={ord.id} className="hover:bg-stone-50/80 transition-colors">
                            <td className="py-3 font-mono font-bold text-stone-900 tabular-nums">#{ord.id?.slice(0, 8)}</td>
                            <td className="py-3 font-medium text-stone-900">{ord.customer_name || 'Customer'}</td>
                            <td className="py-3 uppercase font-semibold text-[11px]">
                              {ord.payment_method === 'prepaid' || ord.payment_method === 'online' || ord.payment_method === 'razorpay' ? (
                                <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Online</span>
                              ) : (
                                <span className="text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">COD</span>
                              )}
                            </td>
                            <td className="py-3 font-bold text-stone-900 tabular-nums font-serif">{formatINR(ord.total_amount)}</td>
                            <td className="py-3">
                              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-800 border border-stone-200 uppercase">
                                {ord.status || 'Confirmed'}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                onClick={() => generateInvoice(ord)}
                                className="text-gold-700 hover:text-gold-900 font-bold px-2 py-1 rounded hover:bg-gold-50 transition"
                              >
                                PDF
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

        </div>
      </main>
    </div>
  );
}
