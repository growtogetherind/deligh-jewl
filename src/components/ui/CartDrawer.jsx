import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, Gift, Sparkles, Tag, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../lib/utils';

export default function CartDrawer() {
  const { 
    cart, 
    isCartOpen, 
    closeCart, 
    updateQuantity, 
    removeFromCart, 
    toggleGiftBox, 
    subtotal, 
    shippingFee, 
    discount, 
    finalTotal,
    applyCoupon,
    removeCoupon,
    couponLoading
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const freeShippingGoal = 499;
  const progressToFreeShipping = Math.min(100, Math.round((subtotal / freeShippingGoal) * 100));
  const amountNeededForFreeShipping = Math.max(0, freeShippingGoal - subtotal);

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        onClick={closeCart}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-gold-200 animate-slideInRight">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-gold-100 flex items-center justify-between bg-gold-50/50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-gold-600" />
              <h2 className="text-base sm:text-lg font-serif font-bold text-heading">Your Shopping Bag</h2>
              <span className="text-xs bg-gold-200 text-gold-900 px-2 py-0.5 rounded-full font-semibold">
                {cart.length}
              </span>
            </div>
            <button
              onClick={closeCart}
              className="p-1 rounded-full text-muted hover:text-heading hover:bg-gold-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          <div className="bg-gold-50/70 p-3 border-b border-gold-100 text-xs">
            <div className="flex items-center justify-between mb-1 text-[11px] font-medium text-gold-900">
              {amountNeededForFreeShipping > 0 ? (
                <span>Add <strong>{formatINR(amountNeededForFreeShipping)}</strong> more for <strong>FREE Delivery</strong></span>
              ) : (
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Congratulations! You unlocked FREE Delivery!
                </span>
              )}
              <span>{progressToFreeShipping}%</span>
            </div>
            <div className="w-full bg-gold-200/60 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gold-500 h-full transition-all duration-500 rounded-full"
                style={{ width: `${progressToFreeShipping}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted">
                <div className="w-16 h-16 rounded-full bg-gold-50 flex items-center justify-center text-gold-400 mb-3">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-lg font-bold text-heading mb-1">Your bag is empty</h3>
                <p className="text-xs text-body mb-6">Discover our waterproof anti-tarnish collection and add luxury to your everyday look.</p>
                <button
                  onClick={() => { closeCart(); navigate('/category/all'); }}
                  className="px-6 py-2.5 rounded-full bg-primary text-white text-xs font-semibold hover:bg-gold-600 transition shadow-sm"
                >
                  Explore Jewellery
                </button>
              </div>
            ) : (
              cart.map((item) => {
                const key = item.cartVariantKey || item.id;
                return (
                  <div key={key} className="p-3 rounded-xl border border-gold-100 bg-white shadow-sm flex gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-lg border border-gold-100 shrink-0"
                    />

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs font-semibold text-heading line-clamp-1">{item.name}</h4>
                          <button
                            onClick={() => removeFromCart(key)}
                            className="text-muted hover:text-rose-500 p-0.5 transition"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5 mt-1 text-[11px] text-body">
                          {item.selectedSize && (
                            <span className="bg-gold-50 px-1.5 py-0.5 rounded text-gold-800 border border-gold-200/50">
                              Size: {item.selectedSize}
                            </span>
                          )}
                          {item.selectedFinish && (
                            <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                              {item.selectedFinish}
                            </span>
                          )}
                        </div>

                        {/* Gift Box Addon Toggle */}
                        <label className="flex items-center gap-1.5 mt-2 cursor-pointer text-[11px] text-gold-900 select-none">
                          <input
                            type="checkbox"
                            checked={Boolean(item.hasGiftBox)}
                            onChange={() => toggleGiftBox(key)}
                            className="rounded text-gold-600 focus:ring-gold-500"
                          />
                          <Gift className="w-3.5 h-3.5 text-gold-600" />
                          <span>Luxury Velvet Box (+₹99)</span>
                        </label>
                      </div>

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gold-50">
                        <div className="flex items-center border border-gold-200 rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateQuantity(key, item.quantity - 1)}
                            className="px-2 py-0.5 hover:bg-gold-50 text-body transition"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-heading">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(key, item.quantity + 1)}
                            className="px-2 py-0.5 hover:bg-gold-50 text-body transition"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-xs font-bold text-gold-700">
                          {formatINR((Number(item.price) + (item.hasGiftBox ? 99 : 0)) * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Cart Footer & Order Summary */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-gold-100 bg-white space-y-3">
              
              {/* Promo Code Input */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-muted absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Coupon (e.g. DELIGHT10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-gold-200 focus:outline-none focus:border-gold-500 uppercase"
                  />
                </div>
                <button
                  onClick={() => applyCoupon(couponInput)}
                  disabled={couponLoading || !couponInput.trim()}
                  className="px-4 py-2 rounded-xl bg-gold-600 text-white text-xs font-semibold hover:bg-gold-700 disabled:opacity-50 transition"
                >
                  Apply
                </button>
              </div>

              {discount.code && (
                <div className="flex items-center justify-between text-xs bg-emerald-50 text-emerald-800 p-2 rounded-lg border border-emerald-200">
                  <span>Coupon <strong>{discount.code}</strong> applied (-{formatINR(discount.amount)})</span>
                  <button onClick={removeCoupon} className="text-rose-500 font-bold hover:underline">Remove</button>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-body pt-2 border-t border-gold-100">
                <div className="flex justify-between">
                  <span>Subtotal (Inclusive of 3% GST):</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discount.amount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Discount:</span>
                    <span>-{formatINR(discount.amount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span>{shippingFee === 0 ? <strong className="text-emerald-700">FREE</strong> : formatINR(shippingFee)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-heading pt-2 border-t border-gold-100">
                  <span>Estimated Total:</span>
                  <span className="text-gold-700 text-base">{formatINR(finalTotal)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-gold-600 transition flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-muted">
                <ShieldCheck className="w-3.5 h-3.5 text-gold-600" />
                <span>Instant UPI • COD Available • 100% Anti-Tarnish Guarantee</span>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
