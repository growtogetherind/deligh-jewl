import { useState, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ConfirmProvider } from './context/ConfirmContext';

// Layout & Common Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import BottomNav from './components/layout/BottomNav';
import SearchModal from './components/layout/SearchModal';
import CartDrawer from './components/ui/CartDrawer';
import ScrollToTop from './components/ui/ScrollToTop';
import ErrorBoundary from './components/ui/ErrorBoundary';
import Loader from './components/ui/Loader';
import AdminOrderAlertBanner from './components/layout/AdminOrderAlertBanner';
import { ProtectedRoute, AdminRoute } from './components/ui/ProtectedRoute';

// Public Storefront Pages (Core Eager Loaded)
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Category from './pages/Category';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';

// Secondary Storefront Pages (Lazy Loaded for Speed)
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const Account = lazy(() => import('./pages/Account'));
const Auth = lazy(() => import('./pages/Auth'));
const Offers = lazy(() => import('./pages/Offers'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Faq = lazy(() => import('./pages/Faq'));
const Terms = lazy(() => import('./pages/Terms'));
const Privacy = lazy(() => import('./pages/Privacy'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Admin Portal Pages (Lazy Loaded — Excluded from customer bundles)
const AdminDashboard = lazy(() => import('./pages/Admin/Dashboard'));
const AdminProducts = lazy(() => import('./pages/Admin/Products'));
const AdminQuickAdd = lazy(() => import('./pages/Admin/QuickAddProduct'));
const AdminOrders = lazy(() => import('./pages/Admin/Orders'));
const AdminCarousel = lazy(() => import('./pages/Admin/Carousel'));
const AdminCategories = lazy(() => import('./pages/Admin/Categories'));
const AdminCustomers = lazy(() => import('./pages/Admin/Customers'));
const AdminCoupons = lazy(() => import('./pages/Admin/Coupons'));
const AdminOffers = lazy(() => import('./pages/Admin/Offers'));
const AdminInventory = lazy(() => import('./pages/Admin/Inventory'));
const AdminReviews = lazy(() => import('./pages/Admin/Reviews'));
const AdminSettings = lazy(() => import('./pages/Admin/Settings'));

const PublicLayout = ({ children, onOpenSearch }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="flex-1 pb-16 lg:pb-0">
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
};

export default function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <Router>
      <ConfirmProvider>
        <AuthProvider>
          <CartProvider>
            <AdminOrderAlertBanner />
            <CartDrawer />
            <ScrollToTop />
            <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
            
            <Toaster
              position="top-center"
              gutter={12}
              containerStyle={{
                top: 28,
              }}
              toastOptions={{
                duration: 2800,
                style: {
                  background: '#FFFFFF',
                  color: '#1A1A1A',
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  letterSpacing: '-0.01em',
                  borderRadius: '14px',
                  padding: '11px 18px',
                  border: '1px solid rgba(194, 163, 112, 0.45)',
                  boxShadow: '0 10px 25px -4px rgba(0, 0, 0, 0.08), 0 4px 10px -2px rgba(0, 0, 0, 0.03)',
                },
                success: {
                  iconTheme: {
                    primary: '#C2A370', // Champagne Gold luxury badge
                    secondary: '#FFFFFF',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#BE123C',
                    secondary: '#FFFFFF',
                  },
                },
              }}
            />

            <Suspense fallback={<Loader text="Loading Delight Jewels..." />}>
              <Routes>
                {/* ===== ADMIN PORTAL ROUTES ===== */}
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
                <Route path="/admin/quick-add" element={<AdminRoute><AdminQuickAdd /></AdminRoute>} />
                <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>} />
                <Route path="/admin/carousel" element={<AdminRoute><AdminCarousel /></AdminRoute>} />
                <Route path="/admin/categories" element={<AdminRoute><AdminCategories /></AdminRoute>} />
                <Route path="/admin/customers" element={<AdminRoute><AdminCustomers /></AdminRoute>} />
                <Route path="/admin/coupons" element={<AdminRoute><AdminCoupons /></AdminRoute>} />
                <Route path="/admin/offers" element={<AdminRoute><AdminOffers /></AdminRoute>} />
                <Route path="/admin/inventory" element={<AdminRoute><AdminInventory /></AdminRoute>} />
                <Route path="/admin/reviews" element={<AdminRoute><AdminReviews /></AdminRoute>} />
                <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />

                {/* ===== CUSTOMER STOREFRONT ROUTES ===== */}
                <Route path="/" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Home /></PublicLayout>} />
                <Route path="/category/:name" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Category /></PublicLayout>} />
                <Route path="/product/:id" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><ProductDetail /></PublicLayout>} />
                <Route path="/cart" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Cart /></PublicLayout>} />
                <Route path="/checkout" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Checkout /></PublicLayout>} />
                <Route path="/order-success/:orderId" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><OrderSuccess /></PublicLayout>} />
                <Route path="/account" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Account /></PublicLayout>} />
                <Route path="/account/orders/:orderId" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><OrderDetail /></PublicLayout>} />
                <Route path="/offers" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Offers /></PublicLayout>} />
                <Route path="/about" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><About /></PublicLayout>} />
                <Route path="/contact" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Contact /></PublicLayout>} />
                <Route path="/faq" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Faq /></PublicLayout>} />
                <Route path="/terms" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Terms /></PublicLayout>} />
                <Route path="/shipping" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Terms /></PublicLayout>} />
                <Route path="/returns" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Terms /></PublicLayout>} />
                <Route path="/privacy" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Privacy /></PublicLayout>} />
                <Route path="/auth" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><Auth /></PublicLayout>} />
                <Route path="*" element={<PublicLayout onOpenSearch={() => setIsSearchOpen(true)}><NotFound /></PublicLayout>} />
              </Routes>
            </Suspense>

          </CartProvider>
        </AuthProvider>
      </ConfirmProvider>
    </Router>
  );
}
