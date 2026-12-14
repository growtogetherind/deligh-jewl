import { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { 
  Check, ShieldCheck, Download, MessageCircle, ArrowRight, 
  MapPin, CreditCard, Sparkles, PhoneCall, Printer, Radar, Lock
} from 'lucide-react';
import { getOrderById } from '../lib/firebase';
import { generateInvoice } from '../lib/invoiceGenerator';
import { formatINR } from '../lib/utils';
import toast from 'react-hot-toast';

export default function OrderSuccess() {
  const { orderId } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);

  useEffect(() => {
    if (!order) {
      const fetchOrder = async () => {
        const item = await getOrderById(orderId);
        if (item) setOrder(item);
      };
      fetchOrder();
    }
  }, [orderId, order]);

  const displayOrder = order || {
    id: orderId || 'DJ-89214',
    customer_name: 'Priya Sharma',
    customer_email: 'priya.sharma@example.com',
    customer_phone: '+91 98201 44521',
    total_amount: 1498,
    subtotal_amount: 1498,
    discount_amount: 50,
    shipping_fee: 0,
    payment_method: 'upi',
    transit_method: 'standard',
    status: 'confirmed',
    shipping_address: {
      name: 'Priya Sharma',
      line1: '402 Oberoi Splendor, JVLR, Andheri East',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400060'
    },
    order_items: [
      {
        name: 'Sleek Luxe Gold & Diamond Hoop Earrings',
        price: 1498,
        quantity: 1,
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuysT8CaeFeqHKiN8JpSu9GH28VXpYcTuMP8TA1egxidD8k2qWaIVgXvLz03zQJ0j6gDE9YTwiQ_cP0oBOeIf4IuD83Jfupa7sxWXMCbcofh3x2VJ05PyNnEUsCPDGghOhm4rKr0nwLvbfR_WB2WcD84OSaobzFhg90QjfgFgY7wIWnyGHvSGlzgiiRVBXIYfx2kIP2448orAZEGJBEva21W-LRpC8euNKoAy52sW91JgpZjlnUvxR'
      }
    ]
  };

  const handleDownloadInvoice = () => {
    try {
      generateInvoice(displayOrder);
      toast.success('Tax Invoice PDF downloaded!');
    } catch (e) {
      console.error(e);
      toast.error('Could not generate PDF. Please try again.');
    }
  };

  return (
    <div className="bg-[#FCF9F8] min-h-screen text-brand-charcoal py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 1. Stepper Breadcrumb (Stitch Screen 06) */}
        <nav aria-label="Acquisition Progress" className="flex items-center justify-center space-x-4 sm:space-x-8 pb-8">
          <div className="flex items-center gap-1.5 text-brand-muted text-xs uppercase tracking-wider font-medium">
            <span>01. Bag</span>
            <Check className="w-3.5 h-3.5 text-brand-goldDark" />
          </div>
          <div className="w-8 sm:w-16 h-px bg-brand-border"></div>
          <div className="flex items-center gap-1.5 text-brand-muted text-xs uppercase tracking-wider font-medium">
            <span>02. Checkout</span>
            <Check className="w-3.5 h-3.5 text-brand-goldDark" />
          </div>
          <div className="w-8 sm:w-16 h-px bg-brand-gold"></div>
          <div className="flex items-center gap-2 text-brand-charcoal text-xs uppercase tracking-wider font-semibold">
            <span className="w-2 h-2 rounded-full bg-brand-gold animate-pulse"></span>
            <span className="text-brand-goldDark">03. Confirmation</span>
          </div>
        </nav>

        {/* 2. Celebration & Prestige Hero Banner (Stitch Screen 06) */}
        <div className="relative bg-white border border-brand-border subtle-shadow p-8 sm:p-12 mb-10 overflow-hidden text-center rounded-2xl">
          <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-brand-gold/10 blur-3xl pointer-events-none"></div>
          <div className="absolute -left-16 -bottom-16 w-56 h-56 rounded-full bg-brand-gold/5 blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col items-center max-w-3xl mx-auto">
            {/* Embellished Gold Seal Icon */}
            <div className="w-16 h-16 rounded-full bg-brand-champagne flex items-center justify-center mb-4 shadow-sm border border-brand-border">
              <div className="w-12 h-12 rounded-full bg-brand-charcoal text-white flex items-center justify-center">
                <Check className="w-6 h-6 text-brand-gold" />
              </div>
            </div>

            <p className="text-[11px] uppercase tracking-[0.25em] text-brand-goldDark font-semibold mb-1">
              Acquisition Registered
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-brand-charcoal font-medium mb-3">
              Thank You for Your Patronage
            </h1>
            <p className="text-xs sm:text-sm text-brand-secondary max-w-2xl font-light mb-6 leading-relaxed">
              Your acquisition has been safely registered and assigned to our Master Jeweller Atelier for final certification and ceremonial vault dispatch.
            </p>

            {/* Order Reference Badge */}
            <div className="inline-flex flex-col sm:flex-row items-center gap-3 sm:gap-6 bg-[#f6f3f2] px-6 py-3 rounded-lg mb-3 border border-brand-borderLight">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase text-brand-muted tracking-wider">Dossier Reference</span>
                <span className="font-mono text-sm font-semibold text-brand-charcoal tracking-wider">
                  #{displayOrder.id}
                </span>
              </div>
              <span className="hidden sm:inline text-brand-border">|</span>
              <div className="flex items-center gap-1.5 text-brand-goldDark text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>BIS Hallmarked & Insured</span>
              </div>
            </div>

            <p className="text-xs text-brand-muted">
              A confirmation dossier and invoice have been dispatched to <strong className="text-brand-charcoal">{displayOrder.customer_email || 'your email'}</strong> and <strong className="text-brand-charcoal">{displayOrder.customer_phone || 'your phone'}</strong>.
            </p>
          </div>
        </div>

        {/* 3. Main Architectural Two-Column Layout (Stitch Screen 06) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          
          {/* LEFT COLUMN: Logistics & Dossier (7 of 12 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Armored Delivery & Consignment Status Card */}
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-brand-border subtle-shadow">
              <div className="flex items-center justify-between pb-4 border-b border-brand-borderLight">
                <div>
                  <span className="text-[10px] uppercase text-brand-goldDark tracking-widest font-semibold block mb-0.5">
                    Logistics Protocol
                  </span>
                  <h2 className="font-serif text-xl text-brand-charcoal font-medium">
                    Armored Delivery & Consignment Status
                  </h2>
                </div>
                <span className="bg-brand-gold/15 text-brand-goldDark text-[11px] uppercase tracking-wider font-semibold px-3 py-1 rounded">
                  Vault In Progress
                </span>
              </div>

              {/* Progress Stepper Timeline (Stitch Screen 06) */}
              <div className="py-6 space-y-6">
                
                {/* Milestone 1 */}
                <div className="flex gap-4 items-start">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-brand-charcoal text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 text-brand-gold" />
                    </div>
                    <div className="w-0.5 h-12 bg-brand-charcoal mt-1"></div>
                  </div>
                  <div className="pt-0.5">
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-sm font-semibold text-brand-charcoal">
                        1. Order Verified & Vault Sealed
                      </h3>
                      <span className="text-[10px] text-brand-goldDark bg-brand-sand px-2 py-0.5 rounded font-semibold">
                        Completed Today
                      </span>
                    </div>
                    <p className="text-xs text-brand-muted mt-0.5">
                      Physical allotment secured in the Mumbai bullion vault under dual-key authorization.
                    </p>
                  </div>
                </div>

                {/* Milestone 2 */}
                <div className="flex gap-4 items-start">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-[#f6f3f2] text-brand-goldDark flex items-center justify-center shrink-0 border border-brand-border">
                      <span className="w-2.5 h-2.5 rounded-full bg-brand-gold animate-ping"></span>
                    </div>
                    <div className="w-0.5 h-12 bg-brand-borderLight mt-1"></div>
                  </div>
                  <div className="pt-0.5">
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-sm font-semibold text-brand-charcoal">
                        2. Master Gemologist Inspection & PVD Quality Seal
                      </h3>
                      <span className="text-[10px] text-brand-muted">In Progress</span>
                    </div>
                    <p className="text-xs text-brand-muted mt-0.5">
                      Microscopic loupe examination, prong tightening, and waterproof anti-tarnish warranty verification.
                    </p>
                  </div>
                </div>

                {/* Milestone 3 */}
                <div className="flex gap-4 items-start">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-[#f6f3f2] text-brand-muted flex items-center justify-center shrink-0 border border-brand-border">
                      <Lock className="w-4 h-4 text-brand-muted" />
                    </div>
                    <div className="w-0.5 h-12 bg-brand-borderLight mt-1"></div>
                  </div>
                  <div className="pt-0.5">
                    <h3 className="font-serif text-sm font-medium text-brand-secondary">
                      3. Tamper-Evident Armored Dispatch
                    </h3>
                    <p className="text-xs text-brand-muted mt-0.5">
                      Dual-custody transit via specialized armored courier with real-time GPS telemetry.
                    </p>
                  </div>
                </div>

                {/* Milestone 4 */}
                <div className="flex gap-4 items-start">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-[#f6f3f2] text-brand-muted flex items-center justify-center shrink-0 border border-brand-border">
                      <Sparkles className="w-4 h-4 text-brand-muted" />
                    </div>
                  </div>
                  <div className="pt-0.5">
                    <h3 className="font-serif text-sm font-medium text-brand-secondary">
                      4. White-Glove Handover with One-Time PIN
                    </h3>
                    <p className="text-xs text-brand-muted mt-0.5">
                      Estimated Arrival: <strong className="text-brand-charcoal">In 3–4 Days</strong> (Direct delivery to consignee with OTP match).
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Shipping Destination & Payment Dossier Cards Grid (Stitch Screen 06) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Shipping Destination */}
              <div className="bg-white p-5 rounded-xl border border-brand-border subtle-shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-brand-goldDark mb-2 text-xs font-semibold uppercase tracking-wider">
                    <MapPin className="w-4 h-4" />
                    <span>Shipping Destination</span>
                  </div>
                  <h4 className="font-serif text-sm font-semibold text-brand-charcoal">
                    {displayOrder.shipping_address?.name || displayOrder.customer_name}
                  </h4>
                  <p className="text-xs text-brand-secondary mt-1 leading-relaxed">
                    {displayOrder.shipping_address?.line1}<br />
                    {displayOrder.shipping_address?.city}, {displayOrder.shipping_address?.state} — {displayOrder.shipping_address?.pincode}
                  </p>
                </div>
                <div className="mt-4 pt-2 bg-[#f6f3f2] p-2.5 rounded flex items-center justify-between text-xs">
                  <span className="text-brand-muted uppercase text-[10px]">Transit Protocol</span>
                  <span className="text-brand-goldDark font-semibold">Armored (OTP Protected)</span>
                </div>
              </div>

              {/* Settlement Mode */}
              <div className="bg-white p-5 rounded-xl border border-brand-border subtle-shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-brand-goldDark mb-2 text-xs font-semibold uppercase tracking-wider">
                    <CreditCard className="w-4 h-4" />
                    <span>Payment Settlement</span>
                  </div>
                  <h4 className="font-serif text-sm font-semibold text-brand-charcoal uppercase">
                    {displayOrder.payment_method === 'upi' ? 'Instant UPI Transfer' : displayOrder.payment_method}
                  </h4>
                  <div className="mt-1 space-y-1 text-xs text-brand-secondary">
                    <p><span className="text-brand-muted">Txn ID:</span> {displayOrder.id}</p>
                    <p><span className="text-brand-muted">Gateway:</span> Reserve Bank Verified</p>
                  </div>
                </div>
                <div className="mt-4 pt-2 bg-[#f6f3f2] p-2.5 rounded flex items-center justify-between text-xs">
                  <span className="text-brand-muted uppercase text-[10px]">Authorization</span>
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span> Authorized & Settled
                  </span>
                </div>
              </div>

            </div>

            {/* Quick Action Dossier Bar */}
            <div className="bg-[#f6f3f2] p-4 rounded-xl border border-brand-borderLight flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-brand-charcoal">
                <ShieldCheck className="w-4 h-4 text-brand-goldDark" />
                <span>Official Patron Dossier Ready</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleDownloadInvoice}
                  className="bg-white hover:bg-neutral-50 text-brand-charcoal px-3 py-1.5 rounded text-xs uppercase tracking-wider font-semibold border border-brand-border flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5 text-brand-goldDark" />
                  <span>Invoice (PDF)</span>
                </button>
                <a
                  href={`https://wa.me/919876543210?text=Hi%20Delight%20Jewels!%20My%20Dossier%20Reference%20is%20${displayOrder.id}.%20Can%20you%20share%20my%20courier%20status?`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white hover:bg-neutral-50 text-brand-charcoal px-3 py-1.5 rounded text-xs uppercase tracking-wider font-semibold border border-brand-border flex items-center gap-1.5 transition"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Track on WhatsApp</span>
                </a>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Patron Acquisition Summary (5 of 12 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-brand-border subtle-shadow space-y-6">
              <h2 className="font-serif text-xl text-brand-charcoal font-medium pb-2 border-b border-brand-borderLight">
                Acquisition Summary
              </h2>

              {/* Items List */}
              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {(displayOrder.order_items || []).map((item, idx) => (
                  <div key={idx} className="flex gap-4 items-center text-xs">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-14 h-14 object-cover rounded bg-[#f7f4ef] border border-brand-borderLight shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif font-semibold text-brand-charcoal truncate">{item.name}</h4>
                      <p className="text-[11px] text-brand-muted">
                        Qty: {item.quantity} • {item.selectedFinish || '18K Gold PVD'}
                      </p>
                      {item.hasGiftBox && (
                        <span className="text-[10px] text-brand-goldDark font-medium">
                          + Midnight Velvet Presentation Box
                        </span>
                      )}
                    </div>
                    <span className="font-serif font-bold text-brand-charcoal">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Calculation Lines */}
              <div className="space-y-2.5 text-xs text-brand-charcoal pt-3 border-t border-brand-borderLight">
                <div className="flex justify-between items-center text-brand-secondary">
                  <span>Gross Value</span>
                  <span className="font-semibold text-brand-charcoal">
                    {formatINR(displayOrder.subtotal_amount || displayOrder.total_amount)}
                  </span>
                </div>

                {displayOrder.discount_amount > 0 && (
                  <div className="flex justify-between items-center text-emerald-800">
                    <span>Privilege Concessions</span>
                    <span className="font-semibold">−{formatINR(displayOrder.discount_amount)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center text-brand-secondary">
                  <span>Insured Delivery</span>
                  <span className="font-semibold text-brand-goldDark">
                    {displayOrder.shipping_fee === 0 ? 'FREE' : formatINR(displayOrder.shipping_fee)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-brand-secondary">
                  <span>GST (3% HSN 7117)</span>
                  <span className="text-brand-muted text-[11px]">Included in total</span>
                </div>
              </div>

              {/* Total Authorized Line */}
              <div className="bg-[#f6f3f2] p-4 rounded-xl flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-brand-secondary font-bold block">
                    Net Authorized Settlement
                  </span>
                  <span className="text-[10px] text-brand-muted">
                    Fully Hallmarked & Insured
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-serif text-2xl font-bold text-brand-charcoal">
                    {formatINR(displayOrder.total_amount)}
                  </span>
                </div>
              </div>

              <Link
                to="/category/all"
                className="w-full py-3.5 bg-brand-charcoal hover:bg-brand-gold text-white text-xs font-semibold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition"
              >
                <span>Continue Exploring Atelier</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Private Concierge Help Box */}
            <div className="bg-white p-5 rounded-xl border border-brand-border text-center space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-brand-goldDark block">
                Dedicated Atelier Concierge
              </span>
              <p className="text-xs text-brand-secondary">
                Our advisors are standing by for insurance certificate queries or customized engraving alterations.
              </p>
              <a
                href="tel:+9102255809200"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-charcoal hover:text-brand-gold transition"
              >
                <PhoneCall className="w-3.5 h-3.5 text-brand-gold" />
                <span>+91 (022) 5580 9200 • Live 10am – 8pm IST</span>
              </a>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
