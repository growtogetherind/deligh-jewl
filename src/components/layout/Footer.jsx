// src/components/layout/Footer.jsx
// High-End Luxury Jewellery Storefront Footer & Trust Ribbon — Deep Obsidian & Champagne Gold Theme

import { Link } from 'react-router-dom';
import { 
  ShieldCheck, Sparkles, Truck, RefreshCw, Heart, Phone, Mail, 
  MapPin, Lock, Award, CheckCircle2, ArrowRight, MessageCircle
} from 'lucide-react';
import Logo from '../ui/Logo';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#12110F] text-stone-300 border-t border-stone-800/90 font-sans relative overflow-hidden">
      
      {/* Subtle Luxury Gradient Accent */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />

      {/* =========================================================================
          1. TRUST & CRAFTSMANSHIP RIBBON
          ========================================================================= */}
      <div className="border-b border-stone-800/80 bg-[#171513]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            
            {/* 1. Anti-Tarnish Polish */}
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-2xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center text-gold-400 group-hover:border-gold-400/50 group-hover:bg-gold-500/15 transition-all shrink-0 shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white text-sm font-serif font-bold tracking-tight">
                  Anti-Tarnish Polish
                </h4>
                <p className="text-stone-400 text-xs mt-0.5 leading-snug">
                  18K Real Gold Dipped • 100% Waterproof
                </p>
              </div>
            </div>

            {/* 2. Pan-India Express */}
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-2xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center text-gold-400 group-hover:border-gold-400/50 group-hover:bg-gold-500/15 transition-all shrink-0 shadow-sm">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white text-sm font-serif font-bold tracking-tight">
                  Pan-India Express
                </h4>
                <p className="text-stone-400 text-xs mt-0.5 leading-snug">
                  Free Insured Delivery On Orders Above ₹499
                </p>
              </div>
            </div>

            {/* 3. Hassle-Free Exchange */}
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-2xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center text-gold-400 group-hover:border-gold-400/50 group-hover:bg-gold-500/15 transition-all shrink-0 shadow-sm">
                <RefreshCw className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white text-sm font-serif font-bold tracking-tight">
                  7-Day Easy Exchange
                </h4>
                <p className="text-stone-400 text-xs mt-0.5 leading-snug">
                  Hassle-Free Doorstep Pickup & Support
                </p>
              </div>
            </div>

            {/* 4. Skin-Safe Hypoallergenic */}
            <div className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-2xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center text-gold-400 group-hover:border-gold-400/50 group-hover:bg-gold-500/15 transition-all shrink-0 shadow-sm">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white text-sm font-serif font-bold tracking-tight">
                  Hypoallergenic Grade
                </h4>
                <p className="text-stone-400 text-xs mt-0.5 leading-snug">
                  Lead & Nickel Free • 316L Surgical Steel
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* =========================================================================
          2. MAIN FOOTER CONTENT
          ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          
          {/* Column 1: Brand Atelier & Compliance */}
          <div className="space-y-4">
            <Logo isLight className="mb-2" />
            
            <p className="text-xs text-stone-400 leading-relaxed">
              Delight Jewellery is India’s premier luxury atelier for high-luster anti-tarnish artificial & fashion jewellery, handcrafted Kundan bridal sets, and minimalist waterproof daily wear.
            </p>

            {/* Statutory Compliance Badges */}
            <div className="p-3.5 rounded-2xl bg-stone-900/80 border border-stone-800 text-[11px] text-stone-400 space-y-1.5 font-mono">
              <div className="flex items-center justify-between">
                <span className="text-stone-500">GSTIN:</span>
                <span className="text-gold-300 font-semibold tracking-wider">27AABBD1234F1Z8</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500">HSN Code:</span>
                <span className="text-stone-200">7117 (Imitation Jewellery)</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-stone-800/80">
                <span className="text-stone-500">Origin:</span>
                <span className="text-white font-sans font-medium flex items-center gap-1">
                  Handcrafted in India 🇮🇳
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Collections */}
          <div>
            <h4 className="text-white text-xs font-serif font-bold uppercase tracking-[0.2em] mb-5 text-gold-400 flex items-center gap-1.5">
              <span>Shop Collections</span>
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-300">
              <li>
                <Link to="/category/necklaces" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Necklaces & Royal Chokers
                </Link>
              </li>
              <li>
                <Link to="/category/earrings" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Earrings, Jhumkas & Daily Hoops
                </Link>
              </li>
              <li>
                <Link to="/category/bangles" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Designer Kadas & Bangles
                </Link>
              </li>
              <li>
                <Link to="/category/bracelets" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Tennis Bracelets & Cuffs
                </Link>
              </li>
              <li>
                <Link to="/category/rings" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Solitaire Rings & Eternity Bands
                </Link>
              </li>
              <li className="pt-1.5">
                <Link 
                  to="/offers" 
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-400 hover:text-gold-300 transition-colors bg-gold-950/40 px-3 py-1.5 rounded-lg border border-gold-800/60"
                >
                  <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                  <span>Exclusive Festive Offers</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Care & Policies */}
          <div>
            <h4 className="text-white text-xs font-serif font-bold uppercase tracking-[0.2em] mb-5 text-gold-400">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-300">
              <li>
                <Link to="/about" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Our Atelier Story & Craft
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Lifetime Anti-Tarnish Care Guide
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Insured Pan-India Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Exchange & Refund Terms
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-gold-400 transition-colors inline-block py-0.5">
                  Privacy & Data Protection Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Grievance Support */}
          <div className="space-y-4">
            <h4 className="text-white text-xs font-serif font-bold uppercase tracking-[0.2em] mb-5 text-gold-400">
              Grievance & Support
            </h4>

            <p className="text-xs text-stone-400 leading-snug">
              Consumer Protection Grievance Officer:
              <br />
              <strong className="text-white font-medium">Krishna Shinde</strong>
            </p>

            <div className="space-y-3 text-xs text-stone-300">
              <a 
                href="mailto:care@delightjewellery.com" 
                className="flex items-center gap-2.5 hover:text-gold-400 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-center text-gold-400 shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                </div>
                <span>care@delightjewellery.com</span>
              </a>

              <a 
                href="tel:+919876543210" 
                className="flex items-center gap-2.5 hover:text-gold-400 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-center text-gold-400 shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <span>+91 98765 43210 (10am–7pm IST)</span>
              </a>

              <div className="flex items-start gap-2.5 text-stone-400">
                <div className="w-7 h-7 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-center text-gold-400 shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <span className="leading-relaxed">Somatane / Pune, Maharashtra, India</span>
              </div>
            </div>

            {/* Quick Admin Portal Access Link */}
            <div className="pt-2">
              <Link
                to="/admin"
                className="text-[11px] text-stone-500 hover:text-gold-400 font-semibold tracking-wider uppercase transition-colors flex items-center gap-1.5"
              >
                <span>Store Management Portal</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* =========================================================================
          3. BOTTOM BAR (COPYRIGHT & SECURITY VERIFICATION)
          ========================================================================= */}
      <div className="border-t border-stone-800/80 bg-[#0F0E0C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-stone-400">
          
          <p className="text-center sm:text-left">
            © {currentYear} <strong className="text-stone-300 font-medium">Delight Jewellery</strong>. Handcrafted with passion in India. All Rights Reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-stone-400">
            <span className="flex items-center gap-1.5 text-stone-300">
              <Lock className="w-3 h-3 text-gold-400" />
              <span>256-Bit SSL Encrypted</span>
            </span>
            <span className="text-stone-700">•</span>
            <span className="text-stone-300">Razorpay Verified</span>
            <span className="text-stone-700">•</span>
            <span className="text-stone-300">UPI Instant Pay</span>
            <span className="text-stone-700">•</span>
            <span className="text-stone-300">Cash on Delivery</span>
          </div>

        </div>
      </div>

    </footer>
  );
}
