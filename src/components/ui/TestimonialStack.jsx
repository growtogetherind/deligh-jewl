// src/components/ui/TestimonialStack.jsx
// Dynamic customer social proof — renders only when approved reviews exist in Firestore

import { useState, useEffect } from 'react';
import { Star, Sparkles, CheckCircle2 } from 'lucide-react';
import { subscribeReviews } from '../../lib/firebase';

export default function TestimonialStack() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const unsub = subscribeReviews(
      (data) => {
        const approved = (data || []).filter(r => r.status === 'Approved' || r.is_approved);
        setReviews(approved.slice(0, 3));
      },
      () => setReviews([])
    );
    return unsub;
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section className="py-16 bg-[#FAF8F5] border-y border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-700 uppercase mb-2 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Customer Love
          </p>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900 tracking-tight">
            Worn & Loved Across India
          </h2>
          <p className="text-sm text-stone-500 mt-2 font-light">
            Genuine experiences from verified patrons of Delight Jewellery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div key={rev.id} className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-gold-500 mb-3">
                  {[...Array(Number(rev.rating) || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-gold-400 text-gold-400" />
                  ))}
                </div>
                {rev.title && (
                  <h4 className="text-sm font-serif font-bold text-stone-900 mb-2">"{rev.title}"</h4>
                )}
                <p className="text-xs text-stone-600 leading-relaxed mb-4">{rev.comment || rev.text}</p>
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-stone-900">{rev.customer || rev.author || 'Verified Buyer'}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <span className="text-[11px] text-stone-400">Verified Customer</span>
                </div>
                {rev.product_name && (
                  <span className="text-[10px] text-gold-800 bg-gold-50 px-2 py-0.5 rounded font-medium border border-gold-200">
                    {rev.product_name}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
