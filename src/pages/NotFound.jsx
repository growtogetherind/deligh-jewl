import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-gold-100 text-gold-600 flex items-center justify-center mb-4 text-2xl font-serif">
        404
      </div>
      <h1 className="text-2xl sm:text-3xl font-serif font-bold text-heading mb-2">Page Not Found</h1>
      <p className="text-xs sm:text-sm text-body max-w-sm mb-6">
        The jewellery collection or page you are looking for does not exist or has been relocated.
      </p>
      <Link
        to="/"
        className="px-6 py-2.5 rounded-full bg-primary text-white text-xs font-semibold hover:bg-gold-600 transition flex items-center gap-2"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Home</span>
      </Link>
    </div>
  );
}
