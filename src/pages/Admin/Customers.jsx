// src/pages/Admin/Customers.jsx
// Customer CRM, lifetime spend, order histories, and user management.

import { useEffect, useState } from 'react';
import { Users, Mail, Phone, ShoppingBag, X, ShieldAlert, ShieldCheck, Search, Sparkles } from 'lucide-react';
import { subscribeAllProfiles, toggleUserBlock, getUserOrders } from '../../lib/firebase';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { useConfirm } from '../../context/ConfirmContext';
import toast from 'react-hot-toast';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const { confirm } = useConfirm();

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeAllProfiles(
      (data) => {
        setCustomers(Array.isArray(data) ? data : []);
        setLoading(false);
      },
      (err) => {
        console.error("Failed to load customer profiles:", err);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleSelectCustomer = async (cust) => {
    setSelectedCustomer(cust);
    setLoadingOrders(true);
    try {
      const orders = await getUserOrders(cust.id);
      setCustomerOrders(orders || []);
    } catch (e) {
      setCustomerOrders([]);
    }
    setLoadingOrders(false);
  };

  const handleToggleBlock = async (cust) => {
    const isBlocking = !cust.is_blocked;
    const ok = await confirm({
      title: isBlocking ? 'Block Customer' : 'Unblock Customer',
      message: `Are you sure you want to ${isBlocking ? 'block' : 'unblock'} ${cust.full_name || cust.email || 'this customer'}?`
    });
    if (!ok) return;

    try {
      await toggleUserBlock(cust.id, isBlocking);
      toast.success(isBlocking ? 'Customer blocked' : 'Customer unblocked');
      if (selectedCustomer?.id === cust.id) {
        setSelectedCustomer({ ...selectedCustomer, is_blocked: isBlocking });
      }
    } catch (e) {
      toast.error('Operation failed');
    }
  };

  const filteredCustomers = customers.filter(c => {
    const q = searchQuery.toLowerCase();
    const name = (c.full_name || '').toLowerCase();
    const email = (c.email || '').toLowerCase();
    const phone = (c.phone || '').toLowerCase();
    return name.includes(q) || email.includes(q) || phone.includes(q);
  });

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />
      <div className="flex-1 p-6 lg:p-10 max-w-7xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-8 border-b border-stone-200/80">
          <div>
            <h1 className="text-2xl font-serif font-bold text-stone-900 flex items-center gap-2">
              <Users className="w-6 h-6 text-gold-600" />
              Customer Relationship CRM
            </h1>
            <p className="text-xs text-stone-500 mt-1">View customer profiles, order history, lifetime spend, and account states</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, phone..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-stone-200/80 rounded-xl text-xs text-stone-900 placeholder-stone-400 focus:border-gold-500 outline-none shadow-sm"
            />
          </div>
        </div>

        {/* Customer Table */}
        <div className="mt-6 bg-white border border-stone-200/80 rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-stone-400 text-xs">Loading customer directory...</div>
          ) : filteredCustomers.length === 0 ? (
            <div className="p-12 text-center text-stone-500 text-xs">
              No customer records found. As customers sign up and place orders, they will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50/70 border-b border-stone-200/80 text-stone-500 uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Registered</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {filteredCustomers.map((cust) => (
                    <tr key={cust.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gold-50 text-gold-700 font-bold flex items-center justify-center border border-gold-200">
                            {(cust.full_name || cust.email || 'C')[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-stone-900">{cust.full_name || 'Anonymous'}</p>
                            <p className="text-[10px] text-stone-400 font-mono">{cust.id.slice(0, 8)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="flex items-center gap-1.5 text-stone-700">
                          <Mail size={12} className="text-stone-400" /> {cust.email || 'N/A'}
                        </div>
                        {cust.phone && (
                          <div className="flex items-center gap-1.5 text-stone-500 text-[11px]">
                            <Phone size={12} className="text-stone-400" /> {cust.phone}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          cust.is_blocked
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}>
                          {cust.is_blocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-stone-500">
                        {cust.created_at?.toDate ? cust.created_at.toDate().toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleSelectCustomer(cust)}
                            className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-[11px] font-semibold border border-stone-200 transition-colors"
                          >
                            Orders
                          </button>
                          <button
                            onClick={() => handleToggleBlock(cust)}
                            className={`p-1.5 rounded-lg text-xs transition-colors ${
                              cust.is_blocked ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200' : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                            }`}
                            title={cust.is_blocked ? 'Unblock user' : 'Block user'}
                          >
                            {cust.is_blocked ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Customer Order Details Drawer / Modal */}
        {selectedCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4">
            <div className="bg-white border border-stone-200/80 rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-stone-200/80">
                <div>
                  <h3 className="font-serif font-bold text-lg text-stone-900">
                    {selectedCustomer.full_name || 'Customer'}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">{selectedCustomer.email} • {selectedCustomer.phone || 'No phone'}</p>
                </div>
                <button onClick={() => setSelectedCustomer(null)} className="text-stone-400 hover:text-stone-700 p-1 rounded-lg">
                  <X size={20} />
                </button>
              </div>

              <div className="mt-4">
                <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-3">Order History</h4>
                {loadingOrders ? (
                  <p className="text-xs text-stone-400 py-6 text-center">Loading orders...</p>
                ) : customerOrders.length === 0 ? (
                  <p className="text-xs text-stone-500 py-6 text-center">No orders recorded for this customer yet.</p>
                ) : (
                  <div className="space-y-3">
                    {customerOrders.map(order => (
                      <div key={order.id} className="bg-stone-50 border border-stone-200/80 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-xs text-stone-900">#{order.id.slice(0, 8).toUpperCase()}</p>
                          <p className="text-[11px] text-stone-500 mt-0.5">
                            {order.order_items?.length || 1} items • ₹{Number(order.total_amount).toLocaleString()}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-gold-50 text-gold-700 border border-gold-200 uppercase">
                          {order.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

