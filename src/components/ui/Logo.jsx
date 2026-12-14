import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ className = '', isLight = false }) {
  return (
    <Link to="/" className={`flex items-center gap-2 group transition ${className}`}>
      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-gold-600 via-gold-400 to-gold-200 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
        <Sparkles className="w-5 h-5 text-white" />
      </div>
      <div className="flex flex-col">
        <span className={`font-serif tracking-wider font-bold text-lg sm:text-xl leading-none ${isLight ? 'text-white' : 'text-heading'}`}>
          DELIGHT
        </span>
        <span className={`text-[9px] tracking-[0.25em] uppercase font-medium ${isLight ? 'text-gold-200' : 'text-gold-600'}`}>
          JEWELLERY
        </span>
      </div>
    </Link>
  );
}
