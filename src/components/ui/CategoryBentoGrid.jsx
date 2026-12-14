// src/components/ui/CategoryBentoGrid.jsx
// Curated asymmetrical bento grid for primary jewellery categories.

import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CategoryBentoGrid() {
  return (
    <section className="py-20 bg-stone-100/50 border-t border-stone-200/80" data-purpose="category-showcase" id="category-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 tracking-tight">
            Curated Jewellery Categories
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 font-light mt-2 max-w-lg mx-auto">
            Discover artisanal expressions of gold, certified solitaires, and heirloom adornments
          </p>
        </div>

        {/* Asymmetrical Bento Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 auto-rows-[170px] sm:auto-rows-[190px] md:auto-rows-[200px]">
          
          {/* 1. Rings (Feature Tall: 2 cols x 2 rows) */}
          <Link
            to="/category/rings"
            className="group relative col-span-2 row-span-2 rounded-2xl overflow-hidden bg-white border border-stone-200/80 hover:border-gold-400 shadow-luxury-sm hover:shadow-luxury-hover transition-all duration-300 flex flex-col"
          >
            <div className="relative w-full flex-1 overflow-hidden bg-[#FAF7F2]">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDyHL1ihK7RV3x6bbOfHSLx1Bb0nFpreaRt9FSyBRu0lu8tLllSywKaQA81zYD_vHU3q0ZlMT6HHg01tLsYHd2xGaVi-MuOoIucE8ACX83FfAEHN51FMeHCc_Ky1LSBJ2IPW3ZZe_qjwqjwmsAVtWUV6ioi85KihY772dA_yOe2ZP5RtNYsjzAAa6ODVKEcFL421agICioPvrwZwBt18IOPaBbcXkzY-kZByNYYIykTjhaDsuedYfKo"
                alt="Delight Jewels Rings"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="absolute top-3.5 left-3.5 bg-white/95 text-stone-900 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-bold shadow-sm border border-stone-200/80 backdrop-blur-sm">
                Bestseller
              </span>
            </div>
            <div className="p-4 sm:p-5 flex items-center justify-between bg-white border-t border-stone-100">
              <div>
                <span className="text-[10px] tracking-wider uppercase text-gold-700 font-semibold block">1,240+ Designs</span>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-stone-900 group-hover:text-gold-700 transition-colors">
                  Rings & Solitaires
                </h3>
              </div>
              <div className="w-8 h-8 rounded-full bg-stone-100 group-hover:bg-gold-500 group-hover:text-stone-950 flex items-center justify-center transition-all duration-200">
                <ArrowRight className="w-4 h-4 text-stone-700 group-hover:text-stone-950" />
              </div>
            </div>
          </Link>

          {/* 2. Earrings (Compact: 1 col x 1 row) */}
          <Link
            to="/category/earrings"
            className="group relative col-span-1 row-span-1 rounded-2xl overflow-hidden bg-white border border-stone-200/80 hover:border-gold-400 shadow-luxury-sm hover:shadow-luxury-hover transition-all duration-300 flex flex-col justify-between p-3.5"
          >
            <div className="h-24 w-full relative overflow-hidden rounded-xl bg-[#FAF7F2]">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAblgVU1E8uAC9RZBxOWGNfDvf6V5kwPaESELIiOYzzdFQURfeFwP4r8ZjgPD1BV2Qa9YR3AYD4VBAkHWavD79CYc1VPorlJQPOl-nSVfCNWld1eH3EKnnwSZYHDKNTT9KVm8z2fhtwzsQ7JWg79qdSTWs8eTTjBtTLJ6vt2buXT57Pz1iSyhDtUabv2pv2GavBWybG5IpFBaqjnTsM0zqxVIlY0Gg7f8wemtIM0TAIPOYVl4j-zj0M"
                alt="Delight Jewels Earrings"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="mt-2">
              <h3 className="font-serif text-sm font-bold text-stone-900 group-hover:text-gold-700 transition-colors leading-tight">
                Earrings
              </h3>
              <p className="text-[10px] text-stone-500 font-light mt-0.5 line-clamp-1">Studs, Drops & Hoops</p>
            </div>
          </Link>

          {/* 3. Pendants (Compact: 1 col x 1 row) */}
          <Link
            to="/category/necklaces"
            className="group relative col-span-1 row-span-1 rounded-2xl overflow-hidden bg-white border border-stone-200/80 hover:border-gold-400 shadow-luxury-sm hover:shadow-luxury-hover transition-all duration-300 flex flex-col justify-between p-3.5"
          >
            <div className="h-24 w-full relative overflow-hidden rounded-xl bg-[#FAF7F2]">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB93INVe1ud9RVWmnw51GlJ6-OjVH33-r7dBk2Bu9YsS2DSDA06Fdt1Fw2lyRCytJi-cohG5CZAM0Qp3TArgtnC2mxJJ-f4ZfF7cLazCXcI5vPB_2H-cIPqMMJGdn96M_mycaeCCr-mDP3WD_sW3b771Thw8NG1bGuEr-1syndDrFJ6SrvMgpiH_1K9WVyp9HRrfXPJId0TpnoS-mnrC0j_KHD_tXw0TdThrAdKLjjLInA2P-sE3Dwu"
                alt="Delight Jewels Pendants"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="mt-2">
              <h3 className="font-serif text-sm font-bold text-stone-900 group-hover:text-gold-700 transition-colors leading-tight">
                Pendants
              </h3>
              <p className="text-[10px] text-stone-500 font-light mt-0.5 line-clamp-1">Everyday & Festive</p>
            </div>
          </Link>

          {/* 4. Solitaires (Feature Tall: 2 cols x 2 rows) */}
          <Link
            to="/category/rings"
            className="group relative col-span-2 row-span-2 rounded-2xl overflow-hidden bg-white border border-stone-200/80 hover:border-gold-400 shadow-luxury-sm hover:shadow-luxury-hover transition-all duration-300 flex flex-col"
          >
            <div className="relative w-full flex-1 overflow-hidden bg-[#FAF7F2]">
              <img
                src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80"
                alt="Solitaire Diamond Rings"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="absolute top-3.5 left-3.5 bg-white/95 text-stone-900 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-bold shadow-sm border border-stone-200/80 backdrop-blur-sm">
                Lab Certified
              </span>
            </div>
            <div className="p-4 sm:p-5 flex items-center justify-between bg-white border-t border-stone-100">
              <div>
                <span className="text-[10px] tracking-wider uppercase text-gold-700 font-semibold block">5A Flawless Cut</span>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-stone-900 group-hover:text-gold-700 transition-colors">
                  Solitaire Diamonds
                </h3>
              </div>
              <div className="w-8 h-8 rounded-full bg-stone-100 group-hover:bg-gold-500 group-hover:text-stone-950 flex items-center justify-center transition-all duration-200">
                <ArrowRight className="w-4 h-4 text-stone-700 group-hover:text-stone-950" />
              </div>
            </div>
          </Link>

          {/* 5. Bangles & Bracelets (Compact: 1 col x 1 row) */}
          <Link
            to="/category/bracelets"
            className="group relative col-span-1 row-span-1 rounded-2xl overflow-hidden bg-white border border-stone-200/80 hover:border-gold-400 shadow-luxury-sm hover:shadow-luxury-hover transition-all duration-300 flex flex-col justify-between p-3.5"
          >
            <div className="h-24 w-full relative overflow-hidden rounded-xl bg-[#FAF7F2]">
              <img
                src="https://images.unsplash.com/photo-1611591475152-4783113828af?auto=format&fit=crop&w=400&q=80"
                alt="Bangles"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="mt-2">
              <h3 className="font-serif text-sm font-bold text-stone-900 group-hover:text-gold-700 transition-colors leading-tight">
                Bracelets
              </h3>
              <p className="text-[10px] text-stone-500 font-light mt-0.5 line-clamp-1">Tennis & Open Kadas</p>
            </div>
          </Link>

          {/* 6. Royal Kundan Sets (Compact: 1 col x 1 row) */}
          <Link
            to="/category/necklaces"
            className="group relative col-span-1 row-span-1 rounded-2xl overflow-hidden bg-white border border-stone-200/80 hover:border-gold-400 shadow-luxury-sm hover:shadow-luxury-hover transition-all duration-300 flex flex-col justify-between p-3.5"
          >
            <div className="h-24 w-full relative overflow-hidden rounded-xl bg-[#FAF7F2]">
              <img
                src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80"
                alt="Kundan Sets"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="mt-2">
              <h3 className="font-serif text-sm font-bold text-stone-900 group-hover:text-gold-700 transition-colors leading-tight">
                Kundan Sets
              </h3>
              <p className="text-[10px] text-stone-500 font-light mt-0.5 line-clamp-1">Bridal Chokers</p>
            </div>
          </Link>

        </div>
      </div>
    </section>
  );
}
