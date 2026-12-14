import { Link } from 'react-router-dom';
import { Sparkles, Calendar, ArrowRight } from 'lucide-react';

export default function TwinPromotionalBanners() {
  return (
    <section className="py-14 bg-white border-y border-brand-border/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          
          {/* Banner 1: The Bespoke Atelier */}
          <div className="group relative rounded-2xl overflow-hidden bg-[#181818] text-white p-8 sm:p-10 flex flex-col justify-between min-h-[320px] shadow-sm">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-[0.25em] text-brand-gold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                Private Commission
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-white mt-1 mb-3">
                The Bespoke Atelier
              </h3>
              <p className="text-xs text-neutral-300 font-light max-w-md leading-relaxed">
                Consult with our senior master jewelers to co-create custom solitaire engagement bands, family heirloom remounts, or bridal trousseau sets.
              </p>
            </div>
            <div className="relative z-10 pt-6">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-gold hover:bg-brand-goldDark text-brand-charcoal hover:text-white font-medium text-xs uppercase tracking-wider transition shadow-md"
              >
                <span>Book Private Consultation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="absolute right-0 bottom-0 top-0 w-1/2 opacity-25 bg-[radial-gradient(#C2A370_1px,transparent_1px)] [background-size:12px_12px] pointer-events-none" />
          </div>

          {/* Banner 2: 10+1 Gold Wealth Plan */}
          <div className="group relative rounded-2xl overflow-hidden bg-brand-sand/80 border border-brand-border p-8 sm:p-10 flex flex-col justify-between min-h-[320px] shadow-sm">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-[0.25em] text-brand-goldDark mb-2">
                <Calendar className="w-3.5 h-3.5" />
                Savings Privilege
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-brand-charcoal mt-1 mb-3">
                10+1 Gold Wealth Plan
              </h3>
              <p className="text-xs text-neutral-600 font-light max-w-md leading-relaxed">
                Invest in 10 equal monthly installments towards certified gold & diamond jewellery, and Delight Jewels funds your 11th installment in full.
              </p>
            </div>
            <div className="relative z-10 pt-6">
              <Link
                to="/offers"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-charcoal hover:bg-brand-gold text-white font-medium text-xs uppercase tracking-wider transition shadow-md"
              >
                <span>Enroll in Wealth Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="absolute right-4 bottom-4 text-brand-gold/20 font-serif text-8xl font-bold select-none pointer-events-none">
              10+1
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
