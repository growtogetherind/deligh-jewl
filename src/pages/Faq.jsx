import { useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';

const FAQS = [
  {
    q: "Is Delight Jewellery really 100% waterproof and anti-tarnish?",
    a: "Yes! All pieces marked 'Anti-Tarnish' are manufactured from 316L surgical-grade stainless steel coated with vacuum PVD 18K Real Gold plating. You can safely wear them in the shower, pool, gym, and during daily handwashing without fading or skin discoloration."
  },
  {
    q: "What payment methods do you accept?",
    a: "We support instant UPI (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards (Visa, Mastercard, RuPay), NetBanking, and Cash on Delivery (COD) across 19,000+ Indian postal codes. Prepaid orders receive an instant ₹50 discount!"
  },
  {
    q: "What is your exchange and replacement policy?",
    a: "We offer a 7-day hassle-free exchange policy. If an item arrives damaged, defective, or with an incorrect size, simply contact our care team on WhatsApp with a short unboxing video for instant exchange dispatch."
  },
  {
    q: "How do I choose the correct ring size?",
    a: "We follow standard Indian Ring Sizes (Sizes 10 through 20). You can click the 'Size Guide' button on any ring product page to view the exact millimeter circumference chart."
  },
  {
    q: "Do your products come in gift packaging?",
    a: "All items arrive in our branded dust-resistant jewelry pouch. For special occasions, you can check 'Luxury Velvet Gift Box (+₹99)' in your cart for our signature gold-embossed drawer box and personalized greeting card."
  }
];

export default function Faq() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="min-h-screen bg-background py-12 sm:py-16">
      <div className="container mx-auto max-w-3xl">
        <div className="text-center mb-12">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-600 uppercase mb-2">Help & Answers</p>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-heading">Frequently Asked Questions</h1>
          <p className="text-sm text-body mt-2">Everything you need to know about materials, sizing, and shipping.</p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-gold-100 overflow-hidden shadow-sm">
              <button
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 font-serif font-bold text-sm sm:text-base text-heading hover:text-gold-600 transition"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-gold-600 shrink-0 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`} />
              </button>
              {openIdx === idx && (
                <div className="px-5 pb-5 text-xs sm:text-sm text-body leading-relaxed border-t border-gold-50 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
