// src/pages/Home.jsx
// Delight Jewellery — Premium Artificial & Fashion Jewellery Storefront

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, Droplets, Award, RefreshCw, ArrowRight, Sparkles 
} from 'lucide-react';

// Components
import HeroSlider from '../components/ui/HeroSlider';
import ProductCard from '../components/ui/ProductCard';
import TestimonialStack from '../components/ui/TestimonialStack';
import Loader from '../components/ui/Loader';
import { getProducts, subscribeCategories, subscribeProducts } from '../lib/firebase';
import { formatINR } from '../lib/utils';

// Fallback Core Categories (Used if no custom categories are saved yet in Admin)
const DEFAULT_CATEGORIES = [
  {
    id: 'earrings',
    name: 'EARRINGS',
    link: '/category/earrings',
    image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'necklaces',
    name: 'NECKLACES',
    link: '/category/necklaces',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'bangles',
    name: 'BANGLES',
    link: '/category/bangles',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'bracelets',
    name: 'BRACELETS',
    link: '/category/bracelets',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80'
  }
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    let isMounted = true;

    // Safety timeout: Never let the customer wait more than 800ms
    const safetyTimer = setTimeout(() => {
      if (isMounted) setLoading(false);
    }, 800);

    // Live subscription to catalog products
    const unsubProducts = subscribeProducts(
      (items) => {
        if (!isMounted) return;
        setProducts(Array.isArray(items) ? items : []);
        setLoading(false);
      },
      () => {
        if (isMounted) setLoading(false);
      }
    );

    // Subscribe to dynamic categories configured by the Admin
    const unsubCats = subscribeCategories((cats) => {
      if (!isMounted) return;
      if (cats && cats.length > 0) {
        const active = cats
          .filter(c => c.is_active !== false)
          .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
          .map(c => {
            const fallbackImg = DEFAULT_CATEGORIES.find(d => d.id === (c.slug || '').toLowerCase())?.image || DEFAULT_CATEGORIES[0].image;
            return {
              id: c.slug || c.id || c.name.toLowerCase().replace(/\s+/g, '-'),
              name: (c.name || '').toUpperCase(),
              link: `/category/${c.slug || c.name.toLowerCase().replace(/\s+/g, '-')}`,
              image: c.image || fallbackImg
            };
          });
        if (active.length > 0) {
          setCategories(active);
        }
      }
    });

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
      if (unsubProducts) unsubProducts();
      if (unsubCats) unsubCats();
    };
  }, []);

  // Dynamic tabs derived from active categories
  const bestsellerTabs = useMemo(() => {
    const list = [{ id: 'all', label: 'All Bestsellers' }];
    categories.forEach(c => {
      const label = c.name.charAt(0) + c.name.slice(1).toLowerCase();
      list.push({ id: c.id.toLowerCase(), label });
    });
    return list;
  }, [categories]);

  // Filtered bestsellers based on selected tab
  const filteredBestsellers = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return [];

    let list = products.filter(p => p && (p.is_bestseller || p.is_featured));
    if (list.length === 0) list = products;

    if (activeTab !== 'all') {
      const match = list.filter(p => {
        if (!p) return false;
        const cat = String(p.category || '').toLowerCase().replace(/\s+/g, '-');
        const sub = String(p.sub_category || '').toLowerCase().replace(/\s+/g, '-');
        let tagsList = [];
        if (Array.isArray(p.tags)) {
          tagsList = p.tags.map(t => String(t || '').toLowerCase());
        } else if (typeof p.tags === 'string') {
          tagsList = p.tags.split(',').map(t => t.trim().toLowerCase());
        }
        return (
          cat.includes(activeTab) || 
          sub.includes(activeTab) || 
          tagsList.some(t => t.includes(activeTab))
        );
      });
      return match.length > 0 ? match.slice(0, 8) : list.slice(0, 8);
    }

    return list.slice(0, 8);
  }, [products, activeTab]);

  // Clean pool of products for New Arrivals grid (up to 8 items for a 4-column 2-row / 4x4 layout)
  const arrivalsPool = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return [];
    return [...products].sort((a, b) => (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0)).slice(0, 8);
  }, [products]);

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      
      {/* 1. Hero Carousel */}
      <HeroSlider />

      {/* 2. CATEGORIES — 4 Core Categories (Earrings, Necklaces, Bangles, Bracelets) */}
      <section className="py-12 sm:py-16 bg-white border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-[22px] font-sans font-medium uppercase tracking-[0.2em] text-stone-900">
              CATEGORIES
            </h2>
          </div>

          {/* Dynamic Category Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {categories.map((cat) => (
              <div key={cat.id} className="flex flex-col items-center group">
                
                {/* Pure clean image card without text overlay */}
                <Link 
                  to={cat.link}
                  className="w-full relative aspect-[16/10] sm:aspect-[4/3] rounded-xl overflow-hidden bg-[#FAF7F2] border border-stone-200/80 shadow-sm group-hover:shadow-md transition-all duration-300 block"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                </Link>

                {/* Rectangular button below card */}
                <Link
                  to={cat.link}
                  className="mt-4 w-auto min-w-[140px] text-center px-7 py-2.5 bg-white border border-stone-900 text-stone-900 text-[11px] font-sans font-medium uppercase tracking-[0.25em] hover:bg-stone-900 hover:text-white transition-all duration-300 shadow-sm"
                >
                  {cat.name}
                </Link>

              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 3. New Arrivals (Clean 4-column Grid — Non-scrollable) */}
      <section className="py-14 sm:py-20 bg-white border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4">
            <div>
              <span className="text-xs font-semibold text-gold-700 uppercase tracking-widest block mb-1">
                Fresh Designs
              </span>
              <h2 className="text-[22px] sm:text-2xl font-serif font-bold text-stone-900 tracking-tight">
                New Arrivals
              </h2>
            </div>
            
            <Link
              to="/category/all"
              className="text-xs font-semibold text-gold-700 hover:text-gold-800 transition-colors flex items-center gap-1.5 group shrink-0"
            >
              <span>View All New Releases</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Proper Uniform Product Grid (2 columns on mobile, 4 on desktop) */}
          {loading ? (
            <Loader text="Loading new arrivals..." />
          ) : arrivalsPool.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-stone-200 rounded-2xl bg-stone-50/50 p-8">
              <Sparkles className="w-8 h-8 text-gold-500 mx-auto mb-2 opacity-60" />
              <h3 className="font-serif font-bold text-base text-stone-900">New Collection Arriving Soon</h3>
              <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
                Our artisans are curating fresh designs. Check back shortly or explore our core categories above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {arrivalsPool.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

        </div>
      </section>

      {/* 4. Trending Bestsellers with Category Tabs */}
      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-[22px] sm:text-2xl font-serif font-bold text-stone-900 tracking-tight">
                Trending Bestsellers
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-1.5 font-light">
                Handcrafted artificial & fashion jewellery favored by style lovers across India
              </p>
            </div>
            <Link
              to="/category/all"
              className="text-xs font-semibold text-gold-700 hover:text-gold-800 transition-colors flex items-center gap-1.5 group shrink-0"
            >
              <span>Explore All Jewels</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
            {bestsellerTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-stone-900 text-white shadow-luxury-sm'
                    : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Uniform Product Cards Grid */}
          {loading ? (
            <Loader text="Loading bestsellers..." />
          ) : filteredBestsellers.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-stone-200 rounded-2xl bg-white p-8">
              <Sparkles className="w-8 h-8 text-gold-500 mx-auto mb-2 opacity-60" />
              <h3 className="font-serif font-bold text-base text-stone-900">Bestseller Collection Updating</h3>
              <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
                Explore our full catalogue of anti-tarnish jewellery or check back shortly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {filteredBestsellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

        </div>
      </section>

      {/* 5. Customer Testimonials Stack */}
      <TestimonialStack />

      {/* 6. Features & Brand Assurance Bar (Tailored specifically for Artificial / Fashion Jewellery) */}
      <section className="py-16 bg-white border-t border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            {[
              {
                icon: <Droplets className="w-6 h-6 text-gold-600" />,
                title: 'Waterproof & Sweat-Proof',
                desc: 'Daily wear artificial jewellery crafted to resist sweat and moisture without fading.'
              },
              {
                icon: <ShieldCheck className="w-6 h-6 text-gold-600" />,
                title: 'Anti-Tarnish Polish',
                desc: 'High-durability protective finish that preserves its luster and brilliant shine.'
              },
              {
                icon: <Award className="w-6 h-6 text-gold-600" />,
                title: 'Hypoallergenic & Skin-Safe',
                desc: 'Lead-free and nickel-free materials, gentle and safe for sensitive skin.'
              },
              {
                icon: <RefreshCw className="w-6 h-6 text-gold-600" />,
                title: 'Pan-India Express Delivery',
                desc: 'Secure tamper-evident packaging with Cash on Delivery available.'
              }
            ].map((f, i) => (
              <div 
                key={i} 
                className="group flex flex-col items-center text-center gap-3 p-6 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 hover:border-gold-400 hover:shadow-luxury-hover hover:-translate-y-1 transition-all duration-300"
              >
                <div className="p-3 bg-white rounded-2xl shadow-luxury-sm text-gold-600 group-hover:bg-gold-500 group-hover:text-stone-950 transition-colors duration-300">
                  {f.icon}
                </div>
                <h4 className="text-xs sm:text-sm font-serif font-bold text-stone-900 mt-1">{f.title}</h4>
                <p className="text-[11px] text-stone-500 leading-relaxed font-light">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
