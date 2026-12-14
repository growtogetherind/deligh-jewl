// src/components/layout/AdminOrderAlertBanner.jsx
// Displays a glowing alert banner and allows administrators to acknowledge incoming orders.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellOff, ExternalLink, Sparkles, Volume2 } from 'lucide-react';
import { subscribeAlertState, stopContinuousOrderAlert } from '../../lib/adminAlertManager';

const AdminOrderAlertBanner = () => {
  const [activeAlert, setActiveAlert] = useState(null);

  useEffect(() => {
    return subscribeAlertState(setActiveAlert);
  }, []);

  if (!activeAlert) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] bg-gradient-to-r from-amber-600 via-rose-700 to-amber-700 text-white shadow-2xl px-4 py-3 md:py-3.5 border-b border-amber-400/40 animate-pulse transition-all">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/30 shadow-luxury-sm">
            <Volume2 size={22} className="text-white" />
          </div>
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="bg-white text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider shadow-sm">
                New Order Received
              </span>
              <span className="text-xs font-bold text-amber-200">
                #{activeAlert.orderIdShort || activeAlert.orderId}
              </span>
            </div>
            <p className="text-sm font-black tracking-tight text-white mt-0.5">
              ₹{Number(activeAlert.amount || activeAlert.total).toLocaleString()} from {activeAlert.customer || activeAlert.customerName} ({activeAlert.itemCount || 1} items)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Link
            to="/admin/orders"
            onClick={stopContinuousOrderAlert}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white text-slate-950 hover:bg-amber-50 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95"
          >
            <ExternalLink size={14} /> View Order
          </Link>
          <button
            onClick={stopContinuousOrderAlert}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-950/60 hover:bg-slate-950/80 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all border border-white/20 active:scale-95"
          >
            <BellOff size={14} /> Stop Alarm
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderAlertBanner;

