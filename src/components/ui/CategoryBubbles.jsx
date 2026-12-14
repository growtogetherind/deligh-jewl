// src/components/ui/CategoryBubbles.jsx
// Instagram Story-style circular category bubble navigation (Rubans-inspired).

import { Link } from 'react-router-dom';

const BUBBLE_CATEGORIES = [
  {
    name: 'Earrings',
    tag: 'Jhumkas & Studs',
    link: '/category/earrings',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=400&q=80',
    isHot: true
  },
  {
    name: 'Necklaces',
    tag: 'Chokers & Sets',
    link: '/category/necklaces',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Royal Kundan',
    tag: 'Bridal Heritage',
    link: '/category/jewelry-sets',
    image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=400&q=80',
    isNew: true
  },
  {
    name: 'Bangles',
    tag: 'Kadas & Cuffs',
    link: '/category/bracelets',
    image: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Rings',
    tag: 'Solitaire & Bands',
    link: '/category/rings',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Mangalsutras',
    tag: 'Sacred Fusion',
    link: '/category/necklaces',
    image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Oxidised Silver',
    tag: 'Boho & Tribal',
    link: '/category/all?style=oxidised',
    image: 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Under ₹999',
    tag: 'Pocket Friendly',
    link: '/category/all?maxPrice=999',
    image: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=400&q=80',
    isSale: true
  }
];

export default function CategoryBubbles() {
  return (
    <section className="bg-white py-5 sm:py-7 border-b border-stone-200/80 shadow-luxury-sm" aria-label="Quick Category Stories">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Horizontal Scroll Track */}
        <div className="flex items-center justify-start sm:justify-center gap-5 sm:gap-8 overflow-x-auto no-scrollbar py-2 px-1">
          {BUBBLE_CATEGORIES.map((cat, idx) => (
            <Link
              key={idx}
              to={cat.link}
              className="flex flex-col items-center group shrink-0 min-w-[70px] sm:min-w-[84px] focus:outline-none"
            >
              {/* Circular Avatar with Gradient Ring */}
              <div className="relative">
                <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full p-0.5 transition-all duration-300 group-hover:scale-105 shadow-luxury-sm ${
                  cat.isSale 
                    ? 'bg-gradient-to-tr from-amber-500 via-rose-500 to-amber-600' 
                    : 'bg-gradient-to-tr from-gold-400 via-gold-200 to-gold-500 group-hover:from-gold-600 group-hover:to-gold-300'
                }`}>
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#FAF7F2] p-0.5 border border-white">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-500 ease-out"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80';
                      }}
                    />
                  </div>
                </div>

                {/* Micro Status Badges */}
                {cat.isHot && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-rose-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-tight shadow-sm scale-90 sm:scale-100">
                    Hot
                  </span>
                )}
                {cat.isNew && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-stone-900 text-gold-400 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-tight shadow-sm scale-90 sm:scale-100">
                    New
                  </span>
                )}
                {cat.isSale && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-emerald-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-tight shadow-sm scale-90 sm:scale-100">
                    Sale
                  </span>
                )}
              </div>

              {/* Title & Tag */}
              <span className="text-xs font-semibold text-stone-900 group-hover:text-gold-700 transition-colors mt-2.5 text-center whitespace-nowrap">
                {cat.name}
              </span>
              <span className="text-[10px] text-stone-500 font-light hidden sm:block text-center whitespace-nowrap mt-0.5">
                {cat.tag}
              </span>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
