// src/pages/Admin/Orders.jsx
// Order management and GST dispatch — Light Luxury Theme

import { useState, useEffect, useMemo } from 'react';
import { Package, Download, CheckCircle2, Clock, XCircle, Search, Truck, FileText } from 'lucide-react';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { getAllOrders, updateOrderStatus, subscribeAllOrders } from '../../lib/firebase';
import { formatINR } from '../../lib/utils';
import { generateInvoice } from '../../lib/invoiceGenerator';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const safetyTimer = setTimeout(() => setLoading(false), 800);
    const unsub = subscribeAllOrders(
      (list) => {
        setOrders(list || []);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => {
      clearTimeout(safetyTimer);
      if (unsub) unsub();
    };
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const list = await getAllOrders();
      setOrders(list || []);
      toast.success('Orders refreshed');
    } catch (e) {
      console.error(e);
      toast.error('Failed to refresh orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      toast.success(`Order #${orderId.slice(0, 8)} marked as ${newStatus}`);
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const confirmedCount = orders.filter(o => !o.status || o.status.toLowerCase() === 'confirmed' || o.status.toLowerCase() === 'confirmed_prepaid' || o.status.toLowerCase() === 'confirmed_cod').length;
    const dispatchedCount = orders.filter(o => (o.status || '').toLowerCase() === 'dispatched').length;
    const deliveredCount = orders.filter(o => (o.status || '').toLowerCase() === 'delivered').length;
    const totalRevenue = orders.reduce((acc, o) => acc + (Number(o.total_amount) || 0), 0);
    return { totalOrders, confirmedCount, dispatchedCount, deliveredCount, totalRevenue };
  }, [orders]);

  const filtered = useMemo(() => {
    return orders.filter(o => {
      const statusMatch = filterStatus === 'all' 
        ? true 
        : (o.status || 'confirmed').toLowerCase().includes(filterStatus.toLowerCase());
      
      const q = searchQuery.toLowerCase();
      const searchMatch = !q ||
        (o.id || '').toLowerCase().includes(q) ||
        (o.customer_name || '').toLowerCase().includes(q) ||
        (o.customer_phone || '').toLowerCase().includes(q) ||
        (o.shipping_address?.city || '').toLowerCase().includes(q) ||
        (o.shipping_address?.state || '').toLowerCase().includes(q);

      return statusMatch && searchMatch;
    });
  }, [orders, filterStatus, searchQuery]);

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200/80">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Customer Orders</h1>
              <p className="text-xs text-stone-500 mt-1">Fulfillment tracking, consignment delivery updates, and automated tax invoices.</p>
            </div>
            <button
              onClick={fetchOrders}
              className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-stone-50 text-stone-700 border border-stone-200/80 shadow-sm transition"
            >
              Refresh Orders
            </button>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
              <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wider block">Total Bookings</span>
              <span className="text-2xl font-serif font-bold text-stone-900 tabular-nums mt-1 block">{stats.totalOrders}</span>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
              <span className="text-[11px] font-medium text-amber-700 uppercase tracking-wider block">Pending Packing</span>
              <span className="text-2xl font-serif font-bold text-amber-800 tabular-nums mt-1 block">{stats.confirmedCount}</span>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
              <span className="text-[11px] font-medium text-blue-700 uppercase tracking-wider block">Dispatched / Transit</span>
              <span className="text-2xl font-serif font-bold text-blue-800 tabular-nums mt-1 block">{stats.dispatchedCount}</span>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
              <span className="text-[11px] font-medium text-gold-700 uppercase tracking-wider block">Gross Sales Value</span>
              <span className="text-2xl font-serif font-bold text-stone-900 tabular-nums mt-1 block">{formatINR(stats.totalRevenue)}</span>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-stone-200/80 shadow-sm">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by order ID, customer name, phone, city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200/80 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-gold-500 transition-colors"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs font-medium">
              {[
                { id: 'all', label: `All (${orders.length})` },
                { id: 'confirmed', label: `Confirmed (${stats.confirmedCount})` },
                { id: 'dispatched', label: `Dispatched (${stats.dispatchedCount})` },
                { id: 'delivered', label: `Delivered (${stats.deliveredCount})` },
                { id: 'cancelled', label: 'Cancelled' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setFilterStatus(tab.id)}
                  className={`px-3 py-1.5 rounded-xl transition whitespace-nowrap ${
                    filterStatus === tab.id
                      ? 'bg-stone-900 text-white font-semibold shadow-sm'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Orders Table */}
          {loading ? (
            <Loader text="Loading orders..." />
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-12 text-center">
              <Package className="w-8 h-8 text-stone-400 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-stone-900">No matching customer orders</h3>
              <p className="text-xs text-stone-500 mt-1">Adjust search parameters or status filter above.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-[11px] uppercase tracking-wider text-stone-500 border-b border-stone-200/80 bg-stone-50/70">
                    <tr>
                      <th className="p-4">Order ID & Method</th>
                      <th className="p-4">Customer Details</th>
                      <th className="p-4">Shipping Destination</th>
                      <th className="p-4">Consignment Items</th>
                      <th className="p-4">Total Amount</th>
                      <th className="p-4">Fulfillment Status</th>
                      <th className="p-4 text-right">Tax Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {filtered.map((ord) => {
                      const statusVal = (ord.status || 'confirmed').toLowerCase();
                      return (
                        <tr key={ord.id} className="hover:bg-stone-50/60 transition-colors">
                          <td className="p-4">
                            <span className="font-mono font-bold text-stone-900 block tabular-nums">#{ord.id?.slice(0, 8)}</span>
                            <span className="inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-stone-700 uppercase">
                              {ord.payment_method?.toUpperCase() || 'PREPAID'}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className="font-semibold text-stone-900 text-sm block">{ord.customer_name || 'Customer'}</span>
                            <span className="text-[11px] text-stone-500 font-mono">{ord.customer_phone}</span>
                          </td>
                          <td className="p-4">
                            <span className="text-stone-800 block">{ord.shipping_address?.city || 'India'}, {ord.shipping_address?.state || ''}</span>
                            <span className="text-[10px] text-stone-400 font-mono">{ord.shipping_address?.pincode}</span>
                          </td>
                          <td className="p-4">
                            <span className="font-medium text-stone-800">{ord.order_items?.length || 1} jewellery item(s)</span>
                          </td>
                          <td className="p-4 font-serif font-bold text-stone-900 text-sm tabular-nums">
                            {formatINR(ord.total_amount)}
                          </td>
                          <td className="p-4">
                            <select
                              value={statusVal.includes('confirmed') ? 'confirmed' : statusVal}
                              onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                              className={`text-[11px] font-semibold rounded-lg px-2.5 py-1.5 border focus:outline-none transition-colors ${
                                statusVal === 'delivered'
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                  : statusVal === 'dispatched'
                                  ? 'bg-blue-50 border-blue-200 text-blue-800'
                                  : statusVal === 'cancelled'
                                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                                  : 'bg-amber-50 border-amber-200 text-amber-800'
                              }`}
                            >
                              <option value="confirmed">Confirmed</option>
                              <option value="dispatched">Dispatched / In Transit</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => generateInvoice(ord)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-stone-200 hover:bg-gold-50 text-gold-700 hover:text-gold-900 transition text-[11px] font-bold shadow-sm"
                              title="Download GST Compliant PDF Invoice"
                            >
                              <FileText className="w-3.5 h-3.5 text-gold-600" />
                              <span>PDF</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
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
