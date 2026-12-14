import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Package, Truck, CheckCircle2, Clock } from 'lucide-react';
import { getOrderById } from '../lib/firebase';
import { generateInvoice } from '../lib/invoiceGenerator';
import { formatINR } from '../lib/utils';
import Loader from '../components/ui/Loader';

export default function OrderDetail() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const item = await getOrderById(orderId);
        setOrder(item);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  if (loading) return <Loader text="Retrieving order history..." />;
  if (!order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold font-serif text-heading mb-2">Order Not Found</h2>
        <Link to="/account" className="text-xs text-gold-600 font-bold underline">
          Back to Account
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 sm:py-12">
      <div className="container mx-auto max-w-3xl">
        
        <Link to="/account" className="text-xs text-muted hover:text-heading flex items-center gap-1.5 mb-6">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Account</span>
        </Link>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gold-100 shadow-sm space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gold-100 gap-3">
            <div>
              <span className="text-[11px] font-bold text-gold-700 uppercase tracking-widest block">Order Details</span>
              <h1 className="text-xl sm:text-2xl font-serif font-bold text-heading">#{order.id || orderId}</h1>
            </div>
            <button
              onClick={() => generateInvoice(order)}
              className="px-4 py-2 rounded-xl bg-gold-600 text-white text-xs font-semibold hover:bg-gold-700 transition flex items-center gap-2 self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Tax Invoice</span>
            </button>
          </div>

          {/* Status Badge */}
          <div className="p-4 rounded-2xl bg-gold-50 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-gold-600" />
              <div>
                <h4 className="text-xs font-bold text-heading capitalize">Status: {order.status || 'Confirmed'}</h4>
                <p className="text-[11px] text-body">Payment Mode: {order.payment_method?.toUpperCase() || 'PREPAID'}</p>
              </div>
            </div>
            <span className="text-xs font-bold text-gold-800 bg-white px-3 py-1 rounded-full border border-gold-200">
              {formatINR(order.total_amount)}
            </span>
          </div>

          {/* Order Items */}
          <div>
            <h3 className="text-xs font-bold text-heading uppercase tracking-wider mb-3">Items in this Order</h3>
            <div className="divide-y divide-gold-50">
              {(order.order_items || []).map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-xl border border-gold-100" />
                    <div>
                      <h4 className="font-semibold text-heading">{item.name}</h4>
                      <p className="text-muted text-[11px]">
                        Qty: {item.quantity} {item.selectedSize ? `• Size: ${item.selectedSize}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-heading">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
