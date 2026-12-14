import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getCartItems, upsertCartItem, removeCartItem, emptyCart as clearFirebaseCart, validateCoupon } from '../lib/firebase';
import toast from 'react-hot-toast';

const CartContext = createContext({});
export const useCart = () => useContext(CartContext);

const CART_STORAGE_KEY = 'delight_jewellery_cart';

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [discount, setDiscount] = useState({ amount: 0, code: null });
  const [couponLoading, setCouponLoading] = useState(false);

  const toggleCart = () => setIsCartOpen(prev => !prev);
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.warn("Cart storage sync note:", e);
    }
  }, [cart]);

  // Sync with Firebase if user is logged in
  useEffect(() => {
    if (!user) return;
    const fetchRemoteCart = async () => {
      try {
        const remoteItems = await getCartItems(user.uid);
        if (remoteItems.length > 0) {
          // Merge local and remote
          setCart(prev => {
            const map = new Map();
            [...remoteItems, ...prev].forEach(item => {
              const key = item.cartVariantKey || item.id;
              map.set(key, item);
            });
            return Array.from(map.values());
          });
        }
      } catch (err) {
        console.warn("Remote cart sync note:", err);
      }
    };
    fetchRemoteCart();
  }, [user]);

  // Pricing calculations
  const getCartSubtotal = useCallback(() => {
    return cart.reduce((total, item) => {
      let itemPrice = Number(item.price || 0);
      if (item.hasGiftBox) itemPrice += 99; // Luxury gift box add-on
      return total + (itemPrice * (item.quantity || 1));
    }, 0);
  }, [cart]);

  const subtotal = getCartSubtotal();
  const shippingFee = subtotal >= 499 || subtotal === 0 ? 0 : 70;
  const finalTotal = Math.max(0, subtotal - (discount.amount || 0) + shippingFee);
  const totalItemCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  // Add to cart
  const addToCart = (product, options = {}) => {
    const { 
      selectedSize = product.ring_sizes?.[0] || 'Standard', 
      selectedFinish = product.plating || '18K Gold PVD',
      hasGiftBox = false,
      quantity = 1 
    } = options;

    const variantKey = `${product.id}_${selectedSize}_${selectedFinish}_${hasGiftBox ? 'gift' : 'std'}`
      .toLowerCase().replace(/[^a-z0-9]+/g, '-');

    setCart(prev => {
      const existingIndex = prev.findIndex(item => (item.cartVariantKey || item.id) === variantKey);
      let newCart;

      if (existingIndex > -1) {
        newCart = [...prev];
        newCart[existingIndex].quantity += quantity;
      } else {
        const newItem = {
          ...product,
          cartVariantKey: variantKey,
          selectedSize,
          selectedFinish,
          hasGiftBox,
          quantity
        };
        newCart = [...prev, newItem];
      }

      if (user) {
        const targetItem = newCart.find(i => (i.cartVariantKey || i.id) === variantKey);
        upsertCartItem(user.uid, targetItem);
      }

      return newCart;
    });

    toast.success(`"${product.name}" added to Bag`, { id: `cart-${product.id}` });
    openCart();
  };

  // Update Quantity
  const updateQuantity = (variantKey, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(variantKey);
      return;
    }

    setCart(prev => {
      const nextCart = prev.map(item => {
        if ((item.cartVariantKey || item.id) === variantKey) {
          const updated = { ...item, quantity: newQuantity };
          if (user) upsertCartItem(user.uid, updated);
          return updated;
        }
        return item;
      });
      return nextCart;
    });
  };

  // Toggle Gift Box
  const toggleGiftBox = (variantKey) => {
    setCart(prev => {
      return prev.map(item => {
        if ((item.cartVariantKey || item.id) === variantKey) {
          const updated = { ...item, hasGiftBox: !item.hasGiftBox };
          if (user) upsertCartItem(user.uid, updated);
          return updated;
        }
        return item;
      });
    });
  };

  // Remove from cart
  const removeFromCart = (variantKey) => {
    setCart(prev => {
      const nextCart = prev.filter(item => (item.cartVariantKey || item.id) !== variantKey);
      if (user) removeCartItem(user.uid, variantKey);
      return nextCart;
    });
    toast.success('Item removed from Bag', { id: `remove-${variantKey}` });
  };

  // Clear Cart
  const clearCart = () => {
    setCart([]);
    setDiscount({ amount: 0, code: null });
    localStorage.removeItem(CART_STORAGE_KEY);
    if (user) clearFirebaseCart(user.uid);
  };

  // Apply Coupon
  const applyCoupon = async (code) => {
    if (!code) return;
    setCouponLoading(true);
    try {
      const res = await validateCoupon(code, subtotal);
      if (res.valid) {
        setDiscount({ amount: res.discountAmount || 0, code: res.code });
        toast.success(res.message);
      } else {
        toast.error(res.error || 'Invalid coupon code');
      }
    } catch (e) {
      toast.error('Failed to validate coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setDiscount({ amount: 0, code: null });
    toast.success('Coupon removed');
  };

  return (
    <CartContext.Provider value={{
      cart,
      isCartOpen,
      toggleCart,
      openCart,
      closeCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      toggleGiftBox,
      clearCart,
      subtotal,
      shippingFee,
      discount,
      finalTotal,
      totalItemCount,
      applyCoupon,
      removeCoupon,
      couponLoading
    }}>
      {children}
    </CartContext.Provider>
  );
};
