// src/components/layout/Navbar.jsx
// Main luxury navigation header with live search, category strip, and admin access.

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User, Menu, X, Video, MapPin, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { subscribeSettings, subscribeCategories } from '../../lib/firebase';

const DEFAULT_CATEGORIES = [
  { label: 'Earrings', path: '/category/earrings' },
  { label: 'Necklaces', path: '/category/necklaces' },
  { label: 'Bangles', path: '/category/bangles' },
  { label: 'Bracelets', path: '/category/bracelets' },
  { label: 'Special Offers', path: '/offers', isHighlight: true },
];

export default function Navbar({ onOpenSearch }) {
  const { totalItemCount, openCart } = useCart();
  const { user, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState({
    announcement_enabled: true,
    announcement_text: "✨ Anti-Tarnish & Waterproof Luxury Jewellery | Pan-India Free Delivery Above ₹499",
    announcement_link: "/offers"
  });
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/category/all?search=${encodeURIComponent(searchQuery.trim())}`);
    } else if (onOpenSearch) {
      onOpenSearch();
    }
  };

  useEffect(() => {
    const unsubSettings = subscribeSettings((data) => {
      if (data) setSettings(prev => ({ ...prev, ...data }));
    });

    const unsubCategories = subscribeCategories((cats) => {
      if (cats && cats.length > 0) {
        const active = cats.filter(c => c.is_active !== false);
        const mapped = active.map(c => ({
          label: c.name,
          path: `/category/${c.slug || c.name.toLowerCase().replace(/\s+/g, '-')}`
        }));
        mapped.push({ label: 'Special Offers', path: '/offers', isHighlight: true });
        setCategories(mapped);
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }
    });

    return () => {
      if (unsubSettings) unsubSettings();
      if (unsubCategories) unsubCategories();
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-stone-200/80 transition-all duration-300 shadow-luxury-sm">
      {/* Top Announcement Banner Bar — Controlled by Admin in Settings */}
      {settings.announcement_enabled !== false && settings.announcement_text && (
        <div className="bg-stone-900 text-gold-300 py-1.5 px-4 text-center text-[11px] sm:text-xs font-medium tracking-wide flex items-center justify-center gap-2 border-b border-stone-800">
          {settings.announcement_link ? (
            <Link to={settings.announcement_link} className="hover:text-gold-200 hover:underline transition-all">
              {settings.announcement_text}
            </Link>
          ) : (
            <span>{settings.announcement_text}</span>
          )}
        </div>
      )}

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3.5 flex items-center justify-between gap-4 md:gap-8">
        
        {/* Mobile menu button */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-1.5 text-stone-800 hover:text-gold-600 transition"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* Brand Logo */}
        <Link to="/" className="flex-shrink-0 flex items-center group">
          <span className="font-serif text-2xl font-bold tracking-tight text-stone-900 group-hover:text-gold-600 transition-colors">
            Delight<span className="text-gold-500 font-normal">.</span>Jewels
          </span>
        </Link>

        {/* Universal Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-2xl hidden md:block">
          <div className="relative">
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-24 py-2.5 bg-[#FAF8F5] hover:bg-stone-100/80 focus:bg-white text-xs md:text-sm text-stone-900 placeholder-stone-400 rounded-full border border-stone-200/80 focus:border-gold-500 focus:outline-none transition-all duration-200" 
              placeholder="Search for diamonds, bridal sets, solitaires, rings..." 
              type="text" 
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">
              <Search className="w-4 h-4" />
            </div>
            <button 
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 text-xs px-4 py-1.5 rounded-full font-semibold transition-all duration-200 shadow-luxury-sm"
            >
              Search
            </button>
          </div>
        </form>

        {/* Quick User Actions */}
        <nav aria-label="User shortcuts" className="flex items-center space-x-3 sm:space-x-6 text-stone-800">
          <button 
            onClick={onOpenSearch} 
            className="md:hidden p-2 text-stone-700 hover:text-gold-600 transition"
            title="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          <Link to="/account" className="flex flex-col items-center group text-center relative">
            <User className="w-5 h-5 text-stone-700 group-hover:text-gold-600 transition-colors" />
            <span className="text-[10px] font-medium tracking-wide mt-1 text-stone-600 group-hover:text-stone-900">
              {user ? 'Account' : 'Sign In'}
            </span>
          </Link>

          {/* Admin Portal Shortcut (Always accessible for client preview) */}
          <Link to="/admin" className="flex flex-col items-center group text-center relative" aria-label="Admin Portal">
            <Sparkles className="w-5 h-5 text-gold-600 group-hover:text-gold-700 transition-colors" />
            <span className="text-[10px] font-medium tracking-wide mt-1 text-gold-700">Admin</span>
          </Link>

          {/* Shopping Bag Trigger */}
          <button onClick={openCart} className="flex flex-col items-center group text-center relative" aria-label="Shopping Bag">
            <div className="relative">
              <ShoppingBag className="w-5 h-5 text-stone-700 group-hover:text-gold-600 transition-colors" />
              {totalItemCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-stone-900 text-gold-400 text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {totalItemCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium tracking-wide mt-1 text-stone-600 group-hover:text-stone-900">Bag</span>
          </button>
        </nav>
      </div>

      {/* Category Navigation Strip */}
      <nav aria-label="Product Categories" className="border-t border-stone-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 overflow-x-auto no-scrollbar">
          <ul className="flex items-center justify-center whitespace-nowrap text-[11px] uppercase tracking-wider font-medium text-stone-600 py-2 gap-5 sm:gap-7 md:gap-8">
            {categories.map((cat, idx) => (
              <li key={idx} className="shrink-0">
                <Link
                  to={cat.path}
                  className={`py-1 px-1 transition-colors flex items-center gap-1 hover:text-stone-950 ${
                    cat.isHighlight 
                      ? 'text-gold-700 hover:text-gold-800 font-semibold' 
                      : 'text-stone-600'
                  }`}
                >
                  <span>{cat.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[80px] bg-white z-50 p-6 overflow-y-auto animate-fadeIn border-t border-stone-200">
          <div className="flex flex-col divide-y divide-stone-100">
            {categories.map((item, idx) => (
              <Link
                key={idx}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs font-semibold uppercase tracking-wider text-stone-900 py-3.5 hover:text-gold-600 transition flex items-center justify-between"
              >
                <span>{item.label}</span>
                <span className="text-gold-600">›</span>
              </Link>
            ))}
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-bold uppercase tracking-wider text-gold-600 py-3.5 flex items-center justify-between"
            >
              <span>Admin Management Portal</span>
              <Sparkles className="w-3.5 h-3.5 text-gold-600" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
