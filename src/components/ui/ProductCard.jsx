// src/components/ui/ProductCard.jsx
// Refined luxury product card with single elevation, tabular numerals, and crisp editorial badges.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../lib/utils';
import { transformCloudinaryUrl } from '../../lib/cloudinary';
import toast from 'react-hot-toast';

const FALLBACK_JEWEL_IMG = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const discountPct = product.compare_at_price > product.price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : null;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, {
      selectedSize: product.ring_sizes?.[0] || 'Standard',
      selectedFinish: product.plating || 'Anti-Tarnish Polish',
      quantity: 1
    });
  };

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
    toast(isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist', { icon: '💎' });
  };

  const primaryImage = product.image || (product.gallery && product.gallery[0]) || '';
  const secondaryImage = (product.images && product.images[1]) || (product.gallery && product.gallery[1]) || primaryImage;

  return (
    <article 
      className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden flex flex-col justify-between hover:shadow-luxury-hover hover:-translate-y-1 transition-all duration-300 relative group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Visual Container */}
      <div className="relative bg-[#FAF7F2] aspect-square overflow-hidden flex items-center justify-center">
        {/* Luxury Crisp Badge - Only render when a badge or discount exists */}
        {(product.badge || (discountPct && discountPct > 0)) && (
          <span className="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/95 text-stone-900 shadow-sm border border-stone-200/80 backdrop-blur-sm">
            {product.badge || `${discountPct}% OFF`}
          </span>
        )}

        {/* Wishlist button */}
        <button
          onClick={toggleWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-stone-700 flex items-center justify-center transition-all duration-200 shadow-sm hover:scale-105"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-stone-700'}`} />
        </button>

        {/* Product image */}
        <Link to={`/product/${product.id}`} className="w-full h-full block">
          <img
            src={transformCloudinaryUrl(isHovered ? secondaryImage : primaryImage, { width: 600 })}
            alt={product.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_JEWEL_IMG;
            }}
          />
        </Link>
      </div>

      {/* Details & Pricing */}
      <div className="p-4 flex flex-col flex-grow justify-between">
        <div>
          {/* Title */}
          <Link to={`/product/${product.id}`} className="block">
            <h3 className="text-xs sm:text-sm font-semibold text-stone-900 line-clamp-1 hover:text-gold-700 transition-colors" title={product.name}>
              {product.name}
            </h3>
          </Link>

          {/* Plating / Material subtitle */}
          <p className="text-[11px] text-stone-500 font-light line-clamp-1 mt-0.5">
            {product.anti_tarnish ? 'Anti-Tarnish Polish' : (product.plating || 'Designer Fashion Piece')}
          </p>

          {/* Pricing */}
          <div className="flex items-baseline gap-2 pt-2">
            <span className="text-sm sm:text-base font-bold text-stone-900 font-serif tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.compare_at_price > product.price && (
              <span className="text-xs text-stone-400 line-through tabular-nums">
                {formatINR(product.compare_at_price)}
              </span>
            )}
          </div>

          {/* Stock Tag */}
          <div className="flex items-center gap-1.5 pt-1.5">
            <span className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded-full font-medium ${
              product.stock_quantity > 5 || product.low_stock === 'In Stock'
                ? 'text-emerald-800 bg-emerald-50 border border-emerald-200/60'
                : 'text-amber-800 bg-amber-50 border border-amber-200/60'
            }`}>
              {product.stock_quantity > 5 ? 'In Stock' : 'Few Left'}
            </span>
            <span className="text-[10px] text-stone-400">• Insured Transit</span>
          </div>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleQuickAdd}
          className="w-full mt-3.5 py-2.5 rounded-xl bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-semibold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Add to Cart</span>
        </button>
      </div>
    </article>
  );
}
