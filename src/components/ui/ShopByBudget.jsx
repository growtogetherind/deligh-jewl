// src/components/ui/ShopByBudget.jsx
// Pocket-friendly luxury shopping filters (Rubans-inspired).

import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

const BUDGET_TIERS = [
  {
    title: 'Under ₹499',
    subtitle: 'Petite Studs, Daily Hoops & Minimalist Bands',
    price: '499',
    link: '/category/all?maxPrice=499',
    badge: 'Affordable Luxe',
    image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=600&q=80',
    color: 'from-amber-100 to-amber-50'
  },
  {
    title: 'Under ₹999',
    subtitle: 'Layered Pendants, Tennis Bracelets & Cocktail Rings',
    price: '999',
    link: '/category/all?maxPrice=999',
    badge: 'Best Value',
    image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=600&q=80',
    color: 'from-stone-100 to-stone-50'
  },
  {
    title: 'Under ₹1,499',
    subtitle: 'Grand Meenakari Chokers & Jhumka Sets',
    price: '1499',
    link: '/category/all?maxPrice=1499',
    badge: 'Festive Favorite',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80',
    color: 'from-gold-100 to-gold-50'
  },
  {
    title: 'Bridal Atelier',
    subtitle: 'Royal Polki & 18K Solid Gold Plated Suites',
    price: '2999',
    link: '/category/jewelry-sets',
    badge: 'Heirloom Edition',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80',
    color: 'from-stone-900 to-stone-950',
    isDark: true
  }
];

export default function ShopByBudget() {
  return (
    <section className="py-20 bg-white border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 tracking-tight">
              Shop by Budget
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 font-light mt-1.5">
              Pocket-friendly luxury without compromising on 18K anti-tarnish excellence
            </p>
          </div>
          <Link
            to="/category/all"
            className="text-xs font-semibold text-gold-700 hover:text-gold-800 transition-colors flex items-center gap-1.5 group shrink-0"
          >
            <span>View All Price Points</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BUDGET_TIERS.map((tier, idx) => (
            <Link
              key={idx}
              to={tier.link}
              className={`group relative rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col justify-between shadow-luxury-sm hover:shadow-luxury-hover hover:-translate-y-1 ${
                tier.isDark 
                  ? 'bg-stone-950 border-stone-800 text-white' 
                  : 'bg-white border-stone-200/80 text-stone-900'
              }`}
            >
              {/* Image Stage */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                <img
                  src={tier.image}
                  alt={tier.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  loading="lazy"
                />
                <span className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm backdrop-blur-sm ${
                  tier.isDark
                    ? 'bg-gold-500 text-stone-950'
                    : 'bg-white/95 text-stone-900 border border-stone-200/80'
                }`}>
                  {tier.badge}
                </span>
              </div>

              {/* Text Info */}
              <div className="p-5 flex flex-col justify-between flex-grow">
                <div>
                  <h3 className={`font-serif text-xl font-bold tracking-tight ${
                    tier.isDark ? 'text-white' : 'text-stone-900'
                  } group-hover:text-gold-500 transition-colors`}>
                    {tier.title}
                  </h3>
                  <p className={`text-xs mt-1 line-clamp-2 leading-relaxed font-light ${
                    tier.isDark ? 'text-stone-300' : 'text-stone-500'
                  }`}>
                    {tier.subtitle}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-stone-200/40 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gold-600 group-hover:text-gold-500 flex items-center gap-1">
                    Explore Edit
                  </span>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                    tier.isDark
                      ? 'bg-stone-800 group-hover:bg-gold-500 group-hover:text-stone-950 text-white'
                      : 'bg-stone-100 group-hover:bg-gold-500 group-hover:text-stone-950 text-stone-800'
                  }`}>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}

