import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, Trash2, ShieldCheck, Gift, Tag, Check, 
  ArrowRight, Heart, Lock, Award, RotateCcw, Truck, PhoneCall, Sparkles
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/utils';
import toast from 'react-hot-toast';

export default function Cart() {
  const { 
    cart, 
    updateQuantity, 
    removeFromCart, 
    toggleGiftBox, 
    subtotal, 
    shippingFee, 
    discount, 
    finalTotal,
    applyCoupon,
    removeCoupon,
    couponLoading,
    addToCart
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [giftNoteEnabled, setGiftNoteEnabled] = useState(true);
  const [giftNoteText, setGiftNoteText] = useState('To my beloved, with all my love on our milestone day. Forever intertwined like gold and diamond fire.');
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center bg-[#FCF9F8]">
        <div className="w-20 h-20 rounded-full bg-brand-champagne flex items-center justify-center text-brand-goldDark mb-4 border border-brand-border">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-brand-goldDark mb-1">
          Delight Jewellery
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif text-brand-charcoal font-medium mb-2">
          Your Curated Bag is Empty
        </h1>
        <p className="text-xs sm:text-sm text-brand-muted max-w-sm mb-6">
          Add a stunning piece to your collection from our anti-tarnish artificial and fashion jewellery collections.
        </p>
        <Link
          to="/category/all"
          className="px-8 py-3.5 rounded-full bg-brand-charcoal text-white text-xs uppercase tracking-widest font-medium hover:bg-brand-gold transition shadow-md"
        >
          Explore All Masterpieces
        </Link>
      </div>
    );
  }

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    applyCoupon(couponInput.trim());
  };

  const handleQuickAddCurated = (item) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      compare_at_price: item.compare_at_price,
      image: item.image,
      category: item.category,
      anti_tarnish: true
    }, {
      selectedSize: 'Standard',
      selectedFinish: '18K Gold PVD',
      quantity: 1
    });
  };

  return (
    <div className="bg-[#FCF9F8] min-h-screen text-brand-charcoal">
      
      {/* 1. Minimal Editorial Progress Bar & Step Tracker (Stitch Screen 04) */}
      <section className="w-full bg-[#f6f3f2]/80 py-6 px-4 sm:px-6 lg:px-8 border-b border-brand-borderLight">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-brand-goldDark block mb-0.5 font-medium">
              Delight Haute Joaillerie
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl text-brand-charcoal font-medium">
              Your Curated Bag
            </h1>
          </div>

          {/* Checkout Step Nodes */}
          <div className="flex items-center gap-3 sm:gap-6 text-brand-muted text-[11px] font-medium tracking-wider">
            <div className="flex items-center gap-2 text-brand-goldDark font-semibold">
              <span className="w-6 h-6 rounded-full bg-brand-gold text-white flex items-center justify-center text-[10px]">
                01
              </span>
              <span className="uppercase">Review & Bag</span>
            </div>
            <div className="w-8 sm:w-16 h-px bg-brand-gold/40"></div>
            <div className="flex items-center gap-2 opacity-60">
              <span className="w-6 h-6 rounded-full bg-brand-borderLight text-brand-charcoal flex items-center justify-center text-[10px]">
                02
              </span>
              <span className="uppercase hidden sm:inline">Armored Checkout</span>
              <span className="uppercase sm:hidden">Secure</span>
            </div>
            <div className="w-8 sm:w-16 h-px bg-brand-borderLight"></div>
            <div className="flex items-center gap-2 opacity-60">
              <span className="w-6 h-6 rounded-full bg-brand-borderLight text-brand-charcoal flex items-center justify-center text-[10px]">
                03
              </span>
              <span className="uppercase hidden sm:inline">Vaulting & Dossier</span>
              <span className="uppercase sm:hidden">Vault</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main Bag Content Grid (Stitch Screen 04) */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* LEFT COLUMN: Items & Personalization (8 of 12 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            
            {/* Atelier White-Glove Packaging Notice */}
            <div className="bg-[#f6f3f2] p-5 sm:p-6 rounded-xl flex items-start gap-4 border border-brand-borderLight">
              <Award className="w-7 h-7 text-brand-goldDark shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-brand-charcoal uppercase tracking-wider">
                  Bespoke Atelier Presentation Included
                </h2>
                <p className="text-xs text-brand-secondary leading-relaxed">
                  Every creation is housed in our signature handcrafted midnight velvet jewel box, accompanied by a wax-sealed certificate portfolio detailing individual gemstone clarity, BIS hallmark verification, and master setter signatures.
                </p>
              </div>
            </div>

            {/* Cart Items List */}
            <div className="space-y-6">
              {cart.map((item) => {
                const key = item.cartVariantKey || item.id;
                const itemSavings = (item.compare_at_price > item.price)
                  ? (item.compare_at_price - item.price) * item.quantity
                  : 0;

                return (
                  <div key={key} className="bg-white p-5 sm:p-7 rounded-xl border border-brand-border subtle-shadow">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                      
                      {/* Visual Media Frame */}
                      <div className="sm:col-span-4 relative group overflow-hidden rounded-lg bg-[#f7f4ef]">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full aspect-[4/5] object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 text-[10px] uppercase tracking-widest text-brand-goldDark font-semibold rounded">
                          {item.anti_tarnish ? 'Anti-Tarnish' : 'Fashion Jewellery'}
                        </span>
                      </div>

                      {/* Details & Pricing */}
                      <div className="sm:col-span-8 flex flex-col justify-between h-full space-y-4">
                        <div>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <span className="text-[10px] text-brand-goldDark uppercase tracking-widest font-semibold block mb-0.5">
                                {item.category || 'Atelier Collection'}
                              </span>
                              <h3 className="font-serif text-lg text-brand-charcoal leading-snug">
                                {item.name}
                              </h3>
                            </div>
                            <button
                              onClick={() => removeFromCart(key)}
                              className="text-brand-muted hover:text-rose-600 transition-colors p-1"
                              title="Remove piece"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Specs Pill List */}
                          <div className="flex flex-wrap gap-2 mt-3 text-xs text-brand-secondary">
                            <span className="bg-[#f6f3f2] px-2.5 py-1 rounded">
                              {item.selectedFinish || 'Anti-Tarnish Polish'}
                            </span>
                            {item.selectedSize && item.selectedSize !== 'Standard' && (
                              <span className="bg-[#f6f3f2] px-2.5 py-1 rounded">
                                Size: {item.selectedSize}
                              </span>
                            )}
                            <span className="bg-[#f6f3f2] px-2.5 py-1 rounded">
                              Skin-Safe & Hypoallergenic
                            </span>
                          </div>

                          {/* Velvet Presentation Box Option */}
                          <label className="mt-3 p-3 bg-brand-sand/50 rounded-lg flex items-center gap-2.5 text-xs text-brand-charcoal cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={Boolean(item.hasGiftBox)}
                              onChange={() => toggleGiftBox(key)}
                              className="rounded text-brand-gold focus:ring-brand-gold w-3.5 h-3.5"
                            />
                            <Gift className="w-4 h-4 text-brand-goldDark" />
                            <span>
                              Include Signature Midnight Velvet Presentation Box <strong className="text-brand-goldDark">(+₹99)</strong>
                            </span>
                          </label>
                        </div>

                        {/* Price & Quantity Row */}
                        <div className="pt-3 flex flex-wrap items-center justify-between gap-4 border-t border-brand-borderLight">
                          <div className="flex items-center gap-2 bg-[#f6f3f2] px-3 py-1.5 rounded-full">
                            <button 
                              onClick={() => updateQuantity(key, item.quantity - 1)}
                              className="w-6 h-6 flex items-center justify-center text-brand-charcoal hover:text-brand-gold text-sm font-bold"
                            >
                              −
                            </button>
                            <span className="text-xs px-2 text-brand-charcoal font-semibold">
                              {item.quantity}
                            </span>
                            <button 
                              onClick={() => updateQuantity(key, item.quantity + 1)}
                              className="w-6 h-6 flex items-center justify-center text-brand-charcoal hover:text-brand-gold text-sm font-bold"
                            >
                              +
                            </button>
                          </div>

                          <div className="text-right">
                            <div className="flex items-baseline gap-2 justify-end">
                              <span className="font-serif text-lg font-bold text-brand-charcoal">
                                {formatINR(item.price * item.quantity)}
                              </span>
                              {item.compare_at_price > item.price && (
                                <span className="text-xs line-through text-brand-muted">
                                  {formatINR(item.compare_at_price * item.quantity)}
                                </span>
                              )}
                            </div>
                            {itemSavings > 0 && (
                              <span className="text-[10px] text-brand-goldDark uppercase tracking-widest font-semibold block">
                                Saved {formatINR(itemSavings)} (Atelier Privilege)
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Courier Status */}
                        <div className="pt-1 flex items-center gap-1.5 text-brand-goldDark text-xs">
                          <Truck className="w-3.5 h-3.5" />
                          <span>Insured Express Delivery Dispatch in <strong className="text-brand-charcoal">24 Hours</strong></span>
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>

            {/* Atelier Personalization & Gifting Panel (Stitch Screen 04) */}
            <div className="bg-[#f6f3f2] p-6 sm:p-8 rounded-xl space-y-4 border border-brand-borderLight">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Gift className="w-6 h-6 text-brand-goldDark" />
                  <div>
                    <h3 className="font-serif text-lg text-brand-charcoal font-medium">
                      Atelier Gifting & Personalization
                    </h3>
                    <p className="text-xs text-brand-secondary">
                      Include hand-calligraphed wax-sealed vows, anniversary notes, or celebratory greetings
                    </p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftNoteEnabled}
                    onChange={(e) => setGiftNoteEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-neutral-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white peer-checked:bg-brand-charcoal after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                </label>
              </div>

              {giftNoteEnabled && (
                <div className="space-y-3 pt-2">
                  <span className="text-[11px] uppercase tracking-wider text-brand-secondary font-medium block">
                    Bespoke Inscription on Handmade Parchment (Free)
                  </span>
                  <textarea
                    rows="3"
                    value={giftNoteText}
                    onChange={(e) => setGiftNoteText(e.target.value)}
                    className="w-full bg-white p-3.5 rounded-lg text-xs text-brand-charcoal border border-brand-border focus:outline-none focus:border-brand-gold"
                    placeholder="Enter your private inscription..."
                  />
                  <div className="flex items-center justify-between text-[11px] text-brand-muted">
                    <span className="flex items-center gap-1 text-brand-goldDark">
                      <Sparkles className="w-3.5 h-3.5" />
                      Embossed with gold wax seal crest
                    </span>
                    <span>Complimentary Service</span>
                  </div>
                </div>
              )}
            </div>

            {/* Harmonious Pairings / Suite Recommendations (Stitch Screen 04) */}
            <div className="space-y-4 pt-2">
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-brand-goldDark block mb-0.5 font-semibold">
                    Atelier Curations
                  </span>
                  <h2 className="font-serif text-2xl text-brand-charcoal font-normal">
                    Harmonious Pairings
                  </h2>
                </div>
                <Link to="/category/all" className="text-xs uppercase tracking-wider text-brand-goldDark hover:underline font-semibold flex items-center gap-1">
                  Explore Suite <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Pairing 1: Solitaire Pendant */}
                <div className="bg-white p-5 rounded-xl border border-brand-border flex flex-col justify-between">
                  <div>
                    <div className="relative overflow-hidden rounded-lg bg-[#f7f4ef] mb-3">
                      <img
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAHrlY10uKIm5grYBkCV1GOZbaXogtu0zr18l30nLvtZIsGtNQqmba-EC3_mgnUVe3USzgWB0qQ9pZkANFXLFTQLQJl8UD6ljRqnybykED5z6XCMtUKT6n8SpkCpUD19lhivbf5HrsNLcwt1vU3m0khCU8nFYdjDcEly6Jk6SjSu9FhX6KAE3RmaCkP6-SBEfnWr7kVarM6slczP5H7e7LwWNIEUJiSFqeQDjCCgLaqIiwQ28NnPeMS"
                        alt="Aurelia Solitaire Pendant"
                        className="w-full aspect-[4/3] object-cover"
                      />
                    </div>
                    <div className="flex justify-between items-start mb-1">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-brand-muted block">Pendant Neckwear</span>
                        <h4 className="font-serif text-sm font-semibold text-brand-charcoal">Aurelia Solitaire Pendant</h4>
                      </div>
                      <span className="font-serif text-sm font-bold text-brand-charcoal">₹1,899</span>
                    </div>
                    <p className="text-xs text-brand-secondary line-clamp-2">
                      Matching 18KT cast bezel solitaire designed to sit synchronously with your earrings.
                    </p>
                  </div>
                  <button
                    onClick={() => handleQuickAddCurated({
                      id: 'curated_pendant',
                      name: 'Aurelia Solitaire Pendant',
                      price: 1899,
                      compare_at_price: 2499,
                      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAHrlY10uKIm5grYBkCV1GOZbaXogtu0zr18l30nLvtZIsGtNQqmba-EC3_mgnUVe3USzgWB0qQ9pZkANFXLFTQLQJl8UD6ljRqnybykED5z6XCMtUKT6n8SpkCpUD19lhivbf5HrsNLcwt1vU3m0khCU8nFYdjDcEly6Jk6SjSu9FhX6KAE3RmaCkP6-SBEfnWr7kVarM6slczP5H7e7LwWNIEUJiSFqeQDjCCgLaqIiwQ28NnPeMS',
                      category: 'Pendants'
                    })}
                    className="w-full mt-3 py-2 bg-[#f6f3f2] hover:bg-brand-charcoal hover:text-white text-brand-charcoal text-xs uppercase tracking-wider rounded font-medium transition"
                  >
                    + Add To Selection
                  </button>
                </div>

                {/* Pairing 2: Tennis Line Bracelet */}
                <div className="bg-white p-5 rounded-xl border border-brand-border flex flex-col justify-between">
                  <div>
                    <div className="relative overflow-hidden rounded-lg bg-[#f7f4ef] mb-3">
                      <img
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAKfYf6U0sgGxn-gLYd7mymipPUOwgUKzfD-o_21WBEMF_yZb6uu4iCo8wbC2-hYbrd9NDX7bm59jbMYaYSViDP-zLYIRlbzkq93VTrf4GFaqYpfoeybXiYX76CrvZ8GMAB8eYhPiD9g3vK_8T5Y_Fh34LBzKaURYdhQ9JLYU6h2I6ys2zIZJYv0KrqY2FKWulx8zNUxK5k4zMYAWYENbYDFk2DM4WiN9zHCtuKlExER-bhSTfzRxay"
                        alt="Classic Tennis Line Bracelet"
                        className="w-full aspect-[4/3] object-cover"
                      />
                    </div>
                    <div className="flex justify-between items-start mb-1">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-brand-muted block">Signature Wristwear</span>
                        <h4 className="font-serif text-sm font-semibold text-brand-charcoal">Classic Tennis Line Bracelet</h4>
                      </div>
                      <span className="font-serif text-sm font-bold text-brand-charcoal">₹2,499</span>
                    </div>
                    <p className="text-xs text-brand-secondary line-clamp-2">
                      Continuous stream of 5A brilliant stones with dual atelier safety latch in 18K PVD.
                    </p>
                  </div>
                  <button
                    onClick={() => handleQuickAddCurated({
                      id: 'curated_bracelet',
                      name: 'Classic Tennis Line Bracelet',
                      price: 2499,
                      compare_at_price: 3299,
                      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAKfYf6U0sgGxn-gLYd7mymipPUOwgUKzfD-o_21WBEMF_yZb6uu4iCo8wbC2-hYbrd9NDX7bm59jbMYaYSViDP-zLYIRlbzkq93VTrf4GFaqYpfoeybXiYX76CrvZ8GMAB8eYhPiD9g3vK_8T5Y_Fh34LBzKaURYdhQ9JLYU6h2I6ys2zIZJYv0KrqY2FKWulx8zNUxK5k4zMYAWYENbYDFk2DM4WiN9zHCtuKlExER-bhSTfzRxay',
                      category: 'Bracelets'
                    })}
                    className="w-full mt-3 py-2 bg-[#f6f3f2] hover:bg-brand-charcoal hover:text-white text-brand-charcoal text-xs uppercase tracking-wider rounded font-medium transition"
                  >
                    + Add To Selection
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Sticky Order Summary & Verification (4 of 12 cols) */}
          <div className="lg:col-span-4 sticky top-28 space-y-6">
            
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-brand-border subtle-shadow space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-brand-borderLight">
                <h2 className="font-serif text-xl text-brand-charcoal font-medium">Order Summary</h2>
                <span className="text-[11px] uppercase tracking-widest text-brand-goldDark font-bold">
                  {cart.length} {cart.length === 1 ? 'Piece' : 'Pieces'}
                </span>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 text-xs text-brand-charcoal">
                <div className="flex justify-between items-center text-brand-secondary">
                  <span>Gross Selection Value</span>
                  <span className="font-semibold text-brand-charcoal">{formatINR(subtotal)}</span>
                </div>

                {discount.amount > 0 && (
                  <div className="flex justify-between items-center text-emerald-800 bg-emerald-50 p-2 rounded">
                    <span>Voucher ({discount.code})</span>
                    <span className="font-semibold">−{formatINR(discount.amount)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center text-brand-secondary">
                  <span>Armored Transit & Vaulting</span>
                  <span className="font-semibold text-brand-goldDark uppercase text-[11px] tracking-wider">
                    {shippingFee === 0 ? 'Free (Insured)' : formatINR(shippingFee)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-brand-secondary">
                  <span>Goods & Services Tax (3% GST)</span>
                  <span className="text-brand-muted text-[11px]">Included in total</span>
                </div>
              </div>

              {/* Net Payable Highlight Band */}
              <div className="bg-[#f6f3f2] p-4 rounded-xl">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-widest text-brand-secondary block font-semibold">
                      Net Payable
                    </span>
                    <span className="text-[10px] text-brand-muted">
                      Inclusive of all insured tariffs
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-serif text-2xl font-bold text-brand-charcoal">
                      {formatINR(finalTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Voucher Application Form */}
              <div className="space-y-2">
                <span className="text-[11px] uppercase tracking-wider text-brand-secondary block font-medium">
                  Privilege Voucher / Concierge Code
                </span>
                
                {discount.code ? (
                  <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
                    <span className="font-semibold text-emerald-800">
                      Code: {discount.code} applied!
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-xs text-rose-600 hover:underline font-medium"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex items-center bg-[#f6f3f2] rounded-lg p-1 border border-brand-border">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="e.g. DELIGHT10"
                      className="w-full bg-transparent px-3 py-1.5 text-xs text-brand-charcoal uppercase tracking-wider focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="bg-brand-charcoal text-white text-[11px] uppercase tracking-wider px-4 py-2 rounded font-semibold hover:bg-brand-gold transition"
                    >
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </form>
                )}
                <div className="flex items-center gap-1.5 text-brand-goldDark text-[11px]">
                  <Sparkles className="w-3 h-3" />
                  <span>Try code <strong>DELIGHT10</strong> for 10% instant privilege</span>
                </div>
              </div>

              {/* CTA Action Buttons (Stitch Screen 04) */}
              <div className="space-y-3 pt-2">
                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full py-4 px-6 bg-brand-charcoal hover:bg-brand-gold text-white transition-all duration-300 text-xs font-semibold uppercase tracking-[0.18em] rounded-lg shadow-md flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>Proceed to Secure Checkout</span>
                </button>
                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full py-3 px-6 bg-[#f6f3f2] hover:bg-brand-borderLight text-brand-charcoal transition-colors text-xs font-semibold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2"
                >
                  <span>Express Pay • UPI / NetBanking / COD</span>
                </button>
              </div>

              {/* Instant UPI discount prompt */}
              <div className="p-3 bg-brand-sand/60 rounded-lg text-center text-xs text-brand-secondary border border-brand-borderLight">
                Pay via Instant UPI at next step & get an additional <strong className="text-brand-charcoal">₹50 deduction</strong>!
              </div>
            </div>

            {/* The Delight Joaillerie Charter (Stitch Screen 04) */}
            <div className="bg-white p-6 rounded-xl border border-brand-border subtle-shadow space-y-4">
              <span className="text-[11px] uppercase tracking-[0.2em] text-brand-goldDark block font-semibold">
                The Delight Joaillerie Charter
              </span>
              <div className="space-y-3.5 text-xs text-brand-secondary">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-brand-goldDark shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-brand-charcoal block font-medium">Anti-Tarnish & Sweat-Proof</strong>
                    <span>Crafted on skin-safe stainless steel, shower and sweat safe for daily wear.</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <RotateCcw className="w-5 h-5 text-brand-goldDark shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-brand-charcoal block font-medium">7-Day Hassle-Free Exchange</strong>
                    <span>Complimentary door-step reverse exchange from anywhere in India.</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Truck className="w-5 h-5 text-brand-goldDark shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-brand-charcoal block font-medium">Insured Express Transit</strong>
                    <span>Dispatched through specialized express logistics with tamper-evident security.</span>
                  </div>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/contact"
                  className="w-full py-2.5 bg-[#f6f3f2] hover:text-brand-goldDark text-brand-charcoal transition-colors flex items-center justify-center gap-2 rounded-lg text-xs uppercase tracking-wider font-medium"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Speak with an Atelier Advisor</span>
                </Link>
              </div>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}
