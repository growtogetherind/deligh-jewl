// src/pages/Category.jsx
// Dynamic Category Catalog — Light Luxury Theme

import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Sparkles, RotateCcw, Truck, Award, Video, ArrowRight } from 'lucide-react';
import { getProducts } from '../lib/firebase';
import ProductCard from '../components/ui/ProductCard';
import Loader from '../components/ui/Loader';

const STYLE_PILLS = [
  "All Styles",
  "Anti-Tarnish",
  "Waterproof",
  "Daily Wear",
  "Minimalist",
  "Traditional",
  "Party Wear",
  "Gift Sets"
];

export default function Category() {
  const { name = 'all' } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeStyle, setActiveStyle] = useState('All Styles');
  const [sortBy, setSortBy] = useState('curated');

  const normalizedCategory = name.toLowerCase().trim();

  useEffect(() => {
    let isMounted = true;
    const fetchCategoryProducts = async () => {
      setLoading(true);
      try {
        const queryCategory = normalizedCategory === 'all' ? undefined : normalizedCategory;
        const items = await getProducts({ category: queryCategory });
        if (isMounted) {
          setProducts(items || []);
        }
      } catch (err) {
        console.error("Failed to load category products:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCategoryProducts();
    return () => { isMounted = false; };
  }, [normalizedCategory]);

  const filtered = useMemo(() => {
    let list = [...products];

    if (activeStyle !== 'All Styles') {
      const query = activeStyle.toLowerCase();
      list = list.filter(p => {
        if (!p) return false;
        const sub = (p.sub_category || '').toLowerCase();
        const mat = (p.material || '').toLowerCase();
        const plat = (p.plating || '').toLowerCase();
        let tagsList = [];
        if (Array.isArray(p.tags)) {
          tagsList = p.tags.map(t => String(t || '').toLowerCase());
        } else if (typeof p.tags === 'string') {
          tagsList = p.tags.split(',').map(t => t.trim().toLowerCase());
        }

        if (query === 'anti-tarnish') return p.anti_tarnish !== false;
        if (query === 'waterproof') return p.waterproof !== false;

        return sub.includes(query) || mat.includes(query) || plat.includes(query) || tagsList.some(t => t.includes(query));
      });
    }

    if (sortBy === 'price_asc') {
      list.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sortBy === 'latest') {
      list.sort((a, b) => (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0));
    }

    return list;
  }, [products, activeStyle, sortBy]);

  const displayCategoryTitle = normalizedCategory === 'all' 
    ? 'All Jewellery' 
    : normalizedCategory.charAt(0).toUpperCase() + normalizedCategory.slice(1);

  return (
    <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full bg-[#FAF8F5]">
      
      {/* Breadcrumb Navigation */}
      <section className="mb-6">
        <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-xs text-stone-500 mb-2 font-normal">
          <Link to="/" className="hover:text-stone-900 transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3 text-stone-300" />
          <span className="text-stone-500">Fine Fashion Jewellery</span>
          <ChevronRight className="w-3 h-3 text-stone-300" />
          <span className="text-stone-900 font-medium capitalize">{displayCategoryTitle}</span>
        </nav>

        {/* Title & Product Counter */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 border-b border-stone-200/80 pb-4">
          <div className="flex items-baseline space-x-3">
            <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 tracking-tight font-bold">
              {displayCategoryTitle}
            </h1>
            <span className="text-sm font-light text-stone-500 tracking-wide">
              {filtered.length} {filtered.length === 1 ? 'Design' : 'Curated Designs'}
            </span>
          </div>

          <div className="flex items-center space-x-3 text-xs text-stone-600">
            <span className="text-stone-400">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-stone-200 rounded-lg py-1.5 pl-2.5 pr-7 text-xs font-medium text-stone-800 focus:ring-1 focus:ring-gold-500 cursor-pointer shadow-sm"
            >
              <option value="curated">Curated • Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="latest">Latest Creations</option>
            </select>
          </div>
        </div>

        {/* Quick Filter Pills */}
        <div className="flex items-center space-x-2 sm:space-x-3 overflow-x-auto no-scrollbar pt-4 pb-2">
          {STYLE_PILLS.map((pill) => {
            const isActive = activeStyle === pill;
            return (
              <button
                key={pill}
                onClick={() => setActiveStyle(pill)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'bg-white text-stone-700 border border-stone-200 hover:border-gold-500'
                }`}
              >
                {pill}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Product Grid */}
      {loading ? (
        <div className="py-20">
          <Loader text={`Loading ${displayCategoryTitle} collection...`} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-stone-200 rounded-3xl p-12 sm:p-16 text-center my-8 shadow-sm">
          <Sparkles className="w-10 h-10 text-gold-500 mx-auto mb-3 opacity-60" />
          <h3 className="font-serif font-bold text-xl text-stone-900">No Pieces in This Collection Yet</h3>
          <p className="text-xs text-stone-500 mt-2 max-w-md mx-auto leading-relaxed">
            We are constantly adding fresh anti-tarnish and waterproof jewellery pieces. Check back soon or explore our other collections.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              to="/category/all"
              className="px-5 py-2.5 rounded-xl bg-stone-900 text-white hover:bg-gold-500 hover:text-stone-950 font-bold text-xs transition"
            >
              Browse All Jewellery
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {/* Trust & Guarantee Badges */}
      <section className="mt-20 pt-12 pb-10 border-t border-stone-200/80 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        <div className="flex flex-col items-center p-3">
          <div className="w-10 h-10 rounded-full bg-gold-50 flex items-center justify-center text-gold-700 mb-3 border border-gold-200">
            <Award className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-900">Anti-Tarnish Assurance</h4>
          <p className="text-[11px] text-stone-500 mt-1">18K PVD & Micro Gold Polish</p>
        </div>

        <div className="flex flex-col items-center p-3">
          <div className="w-10 h-10 rounded-full bg-gold-50 flex items-center justify-center text-gold-700 mb-3 border border-gold-200">
            <RotateCcw className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-900">7-Day Replacement</h4>
          <p className="text-[11px] text-stone-500 mt-1">Easy transit defect exchange</p>
        </div>

        <div className="flex flex-col items-center p-3">
          <div className="w-10 h-10 rounded-full bg-gold-50 flex items-center justify-center text-gold-700 mb-3 border border-gold-200">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-900">Skin-Safe & Hypoallergenic</h4>
          <p className="text-[11px] text-stone-500 mt-1">100% Nickel & Lead Free</p>
        </div>

        <div className="flex flex-col items-center p-3">
          <div className="w-10 h-10 rounded-full bg-gold-50 flex items-center justify-center text-gold-700 mb-3 border border-gold-200">
            <Truck className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-900">Pan-India Dispatch</h4>
          <p className="text-[11px] text-stone-500 mt-1">Prepaid & Cash on Delivery</p>
        </div>
      </section>

    </main>
  );
}
