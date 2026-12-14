import { useState, useEffect } from 'react';
import { Settings, Save, ShieldCheck, Truck, Phone, Mail } from 'lucide-react';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { subscribeSettings, db } from '../../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    store_name: "Delight Jewellery",
    phone: "+91 98765 43210",
    email: "care@delightjewellery.com",
    free_shipping_threshold: 499,
    instant_upi_discount: 50,
    announcement_enabled: true,
    announcement_text: "✨ Anti-Tarnish & Waterproof Luxury Jewellery | Pan-India Free Delivery Above ₹499",
    announcement_link: "/offers",
    maintenance_mode: false,
    cod_enabled: true
  });

  useEffect(() => {
    const unsub = subscribeSettings(setSettings);
    return unsub;
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (db) {
        await setDoc(doc(db, 'settings', 'general'), settings, { merge: true });
      }
      toast.success('Store settings saved successfully!');
    } catch (e) {
      toast.error('Failed to save settings.');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="pb-6 border-b border-stone-200/80">
            <span className="text-xs text-gold-700 font-mono tracking-widest uppercase">System Configurations</span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1">Store Settings</h1>
          </div>

          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 space-y-5 text-xs shadow-sm">
            <div>
              <label className="font-semibold text-stone-700 block mb-1">Store Public Name</label>
              <input
                type="text"
                value={settings.store_name}
                onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Customer Care Phone (WhatsApp)</label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Support Email</label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Free Shipping Order Minimum (₹)</label>
                <input
                  type="number"
                  value={settings.free_shipping_threshold}
                  onChange={(e) => setSettings({ ...settings, free_shipping_threshold: Number(e.target.value) })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Instant Prepaid UPI Discount (₹)</label>
                <input
                  type="number"
                  value={settings.instant_upi_discount}
                  onChange={(e) => setSettings({ ...settings, instant_upi_discount: Number(e.target.value) })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-stone-100">
              <div className="flex items-center justify-between mb-2">
                <label className="font-semibold text-stone-800 flex items-center gap-2">
                  <span>Storefront Top Announcement Bar</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={settings.announcement_enabled !== false}
                    onChange={(e) => setSettings({ ...settings, announcement_enabled: e.target.checked })}
                    className="rounded text-gold-600 focus:ring-gold-500"
                  />
                  <span className="text-stone-600 font-medium">Show Banner</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={settings.announcement_text || ''}
                    placeholder="e.g. ✨ Anti-Tarnish & Waterproof Luxury Jewellery | Pan-India Free Delivery Above ₹499"
                    onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={settings.announcement_link || ''}
                    placeholder="Link URL (e.g. /offers)"
                    onChange={(e) => setSettings({ ...settings, announcement_link: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-gold-500 shadow-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 pt-3 border-t border-stone-100">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.cod_enabled}
                  onChange={(e) => setSettings({ ...settings, cod_enabled: e.target.checked })}
                  className="rounded text-gold-600 focus:ring-gold-500"
                />
                <span className="font-semibold text-stone-700">Enable Cash on Delivery (COD)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.maintenance_mode}
                  onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.checked })}
                  className="rounded text-gold-600 focus:ring-gold-500"
                />
                <span className="font-semibold text-stone-700">Store Maintenance Mode</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-bold text-xs transition shadow-md flex items-center justify-center gap-2 mt-4"
            >
              <Save className="w-4 h-4" />
              <span>Save Configuration</span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
