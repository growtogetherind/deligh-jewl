// src/components/ui/CelebritySpotlight.jsx
// Celebrity & Influencer styling showcase (Rubans-inspired).

import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

const CELEB_LOOKS = [
  {
    title: 'The Royal Rajputana Choker',
    styledWith: 'Raw Silk Festive Lehenga',
    celebName: 'Festive Muse Edit',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=700&q=80',
    link: '/category/necklaces',
    price: '₹2,499'
  },
  {
    title: 'Solitaire Cushion Halo Ring',
    styledWith: 'Ivory Satin Evening Gown',
    celebName: 'Red Carpet Solitaires',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=700&q=80',
    link: '/category/rings',
    price: '₹1,299'
  },
  {
    title: 'Meenakari Chandbali Hoops',
    styledWith: 'Handloom Chanderi Saree',
    celebName: 'Celebrity Heritage Edit',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=700&q=80',
    link: '/category/earrings',
    price: '₹999'
  }
];

export default function CelebritySpotlight() {
  return (
    <section className="py-20 bg-[#FAF8F5] border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 tracking-tight">
            Celebrity Spotlight & Styling
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 font-light mt-2 max-w-lg mx-auto">
            As seen on tastemakers, brides, and style icons across India
          </p>
        </div>

        {/* 3 Looks Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {CELEB_LOOKS.map((look, idx) => (
            <div
              key={idx}
              className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-luxury-sm hover:shadow-luxury-hover hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              {/* Media Stage */}
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100">
                <img
                  src={look.image}
                  alt={look.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent flex flex-col justify-end p-6">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-gold-400 mb-1">
                    {look.celebName}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-white leading-tight">
                    {look.title}
                  </h3>
                  <p className="text-xs text-stone-300 font-light mt-1">
                    Styled with {look.styledWith}
                  </p>
                </div>
              </div>

              {/* Bottom Action Strip */}
              <div className="p-4 px-6 flex items-center justify-between bg-white border-t border-stone-100">
                <div>
                  <span className="text-[10px] text-stone-400 uppercase tracking-wider block">Atelier Price</span>
                  <span className="font-serif text-base font-bold text-stone-900 tabular-nums">{look.price}</span>
                </div>
                <Link
                  to={look.link}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 text-xs font-semibold uppercase tracking-wider transition-all duration-200 shadow-luxury-sm"
                >
                  <span>Shop The Look</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

