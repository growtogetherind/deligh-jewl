// src/components/layout/AdminSidebar.jsx
// Delight Jewellery — Elegant Light Theme Admin Sidebar

import { NavLink, Link } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingBag, PlusCircle, Package, 
  Layers, Tag, Star, Settings, ExternalLink, Sparkles,
  Image as ImageIcon, Grid, Users, Gift
} from 'lucide-react';

const ADMIN_LINKS = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Jewellery Products', path: '/admin/products', icon: ShoppingBag },
  { label: 'Add New Product', path: '/admin/quick-add', icon: PlusCircle },
  { label: 'Customer Orders', path: '/admin/orders', icon: Package },
  { label: 'Hero Banners', path: '/admin/carousel', icon: ImageIcon },
  { label: 'Categories', path: '/admin/categories', icon: Grid },
  { label: 'Customer CRM', path: '/admin/customers', icon: Users },
  { label: 'Inventory & Stock', path: '/admin/inventory', icon: Layers },
  { label: 'Coupons & Discounts', path: '/admin/coupons', icon: Tag },
  { label: 'Festive Offers', path: '/admin/offers', icon: Gift },
  { label: 'Customer Reviews', path: '/admin/reviews', icon: Star },
  { label: 'Store Settings', path: '/admin/settings', icon: Settings },
];

export default function AdminSidebar() {
  return (
    <aside className="w-64 bg-white text-stone-700 min-h-screen p-5 flex flex-col justify-between shrink-0 border-r border-stone-200/80 shadow-sm">
      <div>
        <div className="flex items-center gap-3 pb-6 mb-6 border-b border-stone-200/80">
          <div className="w-9 h-9 rounded-xl bg-gold-500 flex items-center justify-center text-stone-950 font-bold shadow-sm">
            <Sparkles className="w-4 h-4 text-stone-950" />
          </div>
          <div>
            <span className="font-serif font-bold text-stone-900 text-sm tracking-tight block">Delight Atelier</span>
            <span className="text-[10px] text-gold-700 font-semibold tracking-widest uppercase">Admin Management</span>
          </div>
        </div>

        <nav className="space-y-1">
          {ADMIN_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/admin'}
                className={({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive 
                    ? 'bg-stone-900 text-white font-semibold shadow-sm' 
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-5 border-t border-stone-200/80">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-50 transition-colors border border-stone-200/80"
        >
          <span>View Storefront</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </aside>
  );
}
