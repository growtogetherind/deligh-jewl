// src/pages/Offers.jsx
// Live promotional vouchers & value collections from Firestore

import { useState, useEffect } from 'react';
import { Tag, Sparkles, Copy, Check, ArrowRight } from 'lucide-react';
import { getProducts, getCoupons } from '../lib/firebase';
import ProductCard from '../components/ui/ProductCard';
import Loader from '../components/ui/Loader';
import toast from 'react-hot-toast';

export default function Offers() {
  const [copiedCode, setCopiedCode] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [under999Items, setUnder999Items] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const [catalog, activeCoupons] = await Promise.all([
          getProducts(),
          getCoupons()
        ]);
        if (isMounted) {
          setUnder999Items((catalog || []).filter(p => p.price <= 999));
          setCoupons((activeCoupons || []).filter(c => c.is_active !== false && c.status !== 'Paused'));
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchData();
    return () => { isMounted = false; };
  }, []);

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Coupon code ${code} copied!`);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-700 uppercase mb-2 flex items-center justify-center gap-1.5">
            <Tag className="w-3.5 h-3.5" />
            Special Deals & Coupons
          </p>
          <h1 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900 tracking-tight">
            Exclusive Offers & Bundles
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-2 font-light">
            Save on high-luster 18K anti-tarnish fashion jewellery.
          </p>
        </div>

        {/* Live Coupon Cards */}
        {coupons.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {coupons.map((c) => (
              <div key={c.id || c.code} className="bg-white p-6 rounded-2xl border-2 border-dashed border-gold-300 shadow-sm relative flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-gold-100 text-gold-800 px-2.5 py-0.5 rounded-full inline-block mb-3">
                    {c.type || 'Promo Voucher'}
                  </span>
                  <h3 className="font-mono text-xl font-bold text-stone-900 mb-2 tracking-wider">
                    {c.code}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed mb-6">
                    {c.description || (c.discount_percentage ? `${c.discount_percentage}% OFF on your order` : `Flat ₹${c.discount_amount} OFF`)}
                    {c.min_purchase > 0 && ` (Min. spend ₹${c.min_purchase.toLocaleString('en-IN')})`}
                  </p>
                </div>

                <button
                  onClick={() => handleCopy(c.code)}
                  className="w-full py-2.5 rounded-xl bg-gold-50 border border-gold-200 text-gold-900 text-xs font-bold hover:bg-gold-100 transition flex items-center justify-center gap-2"
                >
                  {copiedCode === c.code ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-gold-600" />
                      <span>Copy Promo Code</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Under 999 Section */}
        <div>
          <div className="flex items-center justify-between mb-8 border-b border-stone-200/80 pb-4">
            <div>
              <h2 className="text-xl sm:text-3xl font-serif font-bold text-stone-900">
                Under ₹999 Boutique
              </h2>
              <p className="text-xs text-stone-500 mt-1">Waterproof everyday luxury on a friendly budget.</p>
            </div>
          </div>

          {loading ? (
            <Loader text="Loading value deals..." />
          ) : under999Items.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-stone-200 rounded-2xl bg-white p-8">
              <Sparkles className="w-8 h-8 text-gold-500 mx-auto mb-2 opacity-60" />
              <h3 className="font-serif font-bold text-base text-stone-900">Under ₹999 Collection Updating</h3>
              <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
                Check back shortly as new affordable everyday designs are added.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {under999Items.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
