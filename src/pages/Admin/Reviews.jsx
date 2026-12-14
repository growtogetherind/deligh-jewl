import { useState, useEffect } from 'react';
import { Star, CheckCircle, Trash2, MessageSquareQuote } from 'lucide-react';
import AdminSidebar from '../../components/layout/AdminSidebar';
import { subscribeReviews, deleteReview, updateReviewStatus } from '../../lib/firebase';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const safetyTimer = setTimeout(() => setLoading(false), 800);
    const unsubscribe = subscribeReviews(
      (data) => {
        setReviews(data || []);
        setLoading(false);
      },
      (err) => {
        console.error("Reviews subscription error:", err);
        setLoading(false);
      }
    );
    return () => {
      clearTimeout(safetyTimer);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      await deleteReview(id);
      setReviews(prev => prev.filter(r => r.id !== id));
      toast.success('Review removed');
    } catch (err) {
      toast.error('Failed to delete review');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-stone-800 font-sans">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="pb-6 border-b border-stone-200/80">
            <span className="text-xs text-gold-700 font-mono tracking-widest uppercase">Social Proof</span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1">Customer Reviews ({reviews.length})</h1>
          </div>

          {loading ? (
            <Loader text="Loading reviews from Firestore..." />
          ) : reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center shadow-sm">
              <MessageSquareQuote className="w-10 h-10 text-gold-500 mx-auto mb-3 opacity-60" />
              <h3 className="font-serif font-bold text-lg text-stone-900">No Customer Reviews Yet</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1">
                Reviews left by verified buyers on product pages will appear here for moderation and approval.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100 shadow-sm">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-5 flex items-start justify-between gap-4 hover:bg-stone-50/50 transition-colors">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-bold text-stone-900 text-xs">{rev.customer || rev.author || 'Verified Buyer'}</span>
                      {rev.product_name && (
                        <span className="text-[10px] text-gold-700 font-medium">on {rev.product_name}</span>
                      )}
                    </div>
                    <div className="flex text-amber-500 mb-2">
                      {[...Array(Number(rev.rating) || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">{rev.comment || rev.text}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(rev.id)}
                    className="text-stone-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                    title="Delete review"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
