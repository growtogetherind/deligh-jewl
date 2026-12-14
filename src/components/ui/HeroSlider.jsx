// src/components/ui/HeroSlider.jsx
// Editorial hero slider with real-time Firestore synchronization and fallback luxury slides.

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { subscribeCarouselItems } from '../../lib/firebase';

const FALLBACK_SLIDES = [
  {
    id: 'f1',
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBlAcFF-VS54opOWSLemRAytRjA5cPDg9gF-dHgjEuXte3Lp22FhvsOSrdLr2cdewZVg6l9QwAypH0lxvUlGLyey88B6AnadaqM-TNR8DfcbyBBqU7Tk56JvEv-u2d2A6ODS2ywX1xecvoOh7KWdB39qy7kf8w0FTvu4kJQqO9pyWNubKcAW1V54AH3Bde6_Ihz_GGFHhN3P0fOF01s2lb-sr_BGtRXuWUDIpEq5ub-W6hTb71HU8Aj",
    title: "The Sovereign Solitaire & Polki Edit",
    subtitle: "Premium Anti-Tarnish Artificial Jewellery & Handcrafted Designer Suites",
    link: "/category/necklaces",
    cta: "Explore Collection"
  },
  {
    id: 'f2',
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1600&q=85",
    title: "Handcrafted Royal Kundan Choker Sets",
    subtitle: "Authentic Meenakari Reverse Foil Enamel & Radiant Emerald Bead Tassels",
    link: "/category/necklaces",
    cta: "View Bridal Suites"
  }
];

export default function HeroSlider() {
  const [slides, setSlides] = useState(FALLBACK_SLIDES);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const unsub = subscribeCarouselItems(
      (items) => {
        const active = (items || []).filter(item => item.is_active !== false && item.image);
        if (active.length > 0) {
          setSlides(active);
        } else {
          setSlides(FALLBACK_SLIDES);
        }
      },
      () => setSlides(FALLBACK_SLIDES)
    );
    return unsub;
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[current] || slides[0] || FALLBACK_SLIDES[0];

  return (
    <section className="relative bg-[#FAF8F5] border-b border-stone-200/80 overflow-hidden" data-purpose="hero-carousel-banner">
      <div className="relative w-full overflow-hidden group">
        
        {/* Slides Viewport */}
        <div className="relative w-full h-[360px] sm:h-[480px] lg:h-[540px] overflow-hidden bg-stone-900">
          <img
            src={slide.image}
            alt={slide.title || 'Luxury jewellery showcase'}
            className="w-full h-full object-cover object-center transition-all duration-700 ease-out"
          />

          {/* Luxury Scrim Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-stone-950/85 via-stone-950/45 to-transparent flex items-center">
            <div className="max-w-7xl mx-auto px-6 sm:px-12 w-full">
              <div className="max-w-xl text-white">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-normal leading-tight mb-3.5 tracking-tight">
                  {slide.title}
                </h1>
                {slide.subtitle && (
                  <p className="text-xs sm:text-sm text-stone-200/90 font-light mb-6 line-clamp-2 sm:line-clamp-none max-w-lg leading-relaxed">
                    {slide.subtitle}
                  </p>
                )}
                <Link
                  to={slide.link || '/category/all'}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gold-500 hover:bg-gold-600 text-stone-950 font-semibold text-xs uppercase tracking-wider transition-all duration-200 shadow-luxury hover:shadow-luxury-hover hover:scale-[1.02] active:scale-95"
                >
                  <span>{slide.cta || 'Explore Collection'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Carousel Left Chevron Button */}
        {slides.length > 1 && (
          <>
            <button
              onClick={() => setCurrent((current - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
              className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-stone-900 hover:text-gold-600 border border-stone-200/80 shadow-luxury flex items-center justify-center transition-all duration-200 opacity-80 hover:opacity-100 hover:scale-105 z-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              onClick={() => setCurrent((current + 1) % slides.length)}
              aria-label="Next slide"
              className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-stone-900 hover:text-gold-600 border border-stone-200/80 shadow-luxury flex items-center justify-center transition-all duration-200 opacity-80 hover:opacity-100 hover:scale-105 z-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Pagination Indicators */}
            <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrent(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === current ? 'w-6 bg-gold-400' : 'w-1.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
