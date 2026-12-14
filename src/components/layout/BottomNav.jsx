import { NavLink } from 'react-router-dom';
import { Home, Grid, Tag, ShoppingBag, User } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function BottomNav() {
  const { totalItemCount, openCart } = useCart();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gold-100 py-2 px-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-around">
        <NavLink
          to="/"
          className={({ isActive }) => `flex flex-col items-center gap-1 text-[11px] font-medium transition ${
            isActive ? 'text-gold-600 font-bold' : 'text-slate-500 hover:text-gold-600'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/category/all"
          className={({ isActive }) => `flex flex-col items-center gap-1 text-[11px] font-medium transition ${
            isActive ? 'text-gold-600 font-bold' : 'text-slate-500 hover:text-gold-600'
          }`}
        >
          <Grid className="w-5 h-5" />
          <span>Catalog</span>
        </NavLink>

        <NavLink
          to="/offers"
          className={({ isActive }) => `flex flex-col items-center gap-1 text-[11px] font-medium transition ${
            isActive ? 'text-rose-600 font-bold' : 'text-slate-500 hover:text-rose-500'
          }`}
        >
          <Tag className="w-5 h-5" />
          <span>Offers</span>
        </NavLink>

        <button
          onClick={openCart}
          className="flex flex-col items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-gold-600 relative transition"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {totalItemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-gold-500 text-white font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center border border-white">
                {totalItemCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </button>

        <NavLink
          to="/account"
          className={({ isActive }) => `flex flex-col items-center gap-1 text-[11px] font-medium transition ${
            isActive ? 'text-gold-600 font-bold' : 'text-slate-500 hover:text-gold-600'
          }`}
        >
          <User className="w-5 h-5" />
          <span>Profile</span>
        </NavLink>
      </div>
    </nav>
  );
}
