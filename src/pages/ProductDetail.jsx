// src/pages/ProductDetail.jsx
// Haute atelier product detail experience with interactive loupe magnification and smart pairings.

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ShieldCheck, Heart, Star, Truck, 
  RefreshCw, Gift, Ruler, ArrowRight, Check, Lock, Droplets, Award
} from 'lucide-react';
import { getProductById, getProducts } from '../lib/firebase';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/utils';
import { getRecommendedProducts } from '../lib/recommendations';
import ProductImageZoom from '../components/ui/ProductImageZoom';
import RingSizeGuideModal from '../components/ui/RingSizeGuideModal';
import ProductCard from '../components/ui/ProductCard';
import Loader from '../components/ui/Loader';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('Standard Free Size');
  const [selectedFinish, setSelectedFinish] = useState('Anti-Tarnish Gold Polish');
  const [hasGiftBox, setHasGiftBox] = useState(true);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      setLoading(true);
      try {
        const item = await getProductById(id);
        if (item) {
          setProduct(item);
          setActiveImageIdx(0);
          if (item.ring_sizes?.length) {
            setSelectedSize(`Size ${item.ring_sizes[0]}`);
          } else {
            setSelectedSize('Standard Free Size');
          }
          setSelectedFinish(item.plating || 'Anti-Tarnish Gold Polish');

          const catalog = await getProducts();
          const recommendations = getRecommendedProducts(item, catalog, { limit: 4 });
          setRelatedProducts(recommendations.length > 0 ? recommendations : catalog.filter(p => p.id !== item.id).slice(0, 4));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  if (loading) return <Loader text="Unveiling bespoke jewelry details..." />;
  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">Jewellery Item Not Found</h2>
        <Link to="/category/all" className="px-7 py-3 rounded-full bg-stone-900 text-white text-xs font-semibold hover:bg-gold-500 hover:text-stone-950 transition">
          Browse Collections
        </Link>
      </div>
    );
  }

  const galleryImages = [
    product.image,
    ...(product.images || []),
    ...(product.gallery || [])
  ].filter(Boolean);
  const uniqueImages = Array.from(new Set(galleryImages));

  const discountPct = product.compare_at_price > product.price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 50;

  const handleAddToCart = () => {
    addToCart(product, {
      selectedSize,
      selectedFinish,
      hasGiftBox,
      quantity: 1
    });
  };

  const handleBuyNow = () => {
    addToCart(product, {
      selectedSize,
      selectedFinish,
      hasGiftBox,
      quantity: 1
    });
    navigate('/checkout');
  };

  const handleCheckPincode = () => {
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPincodeStatus({ valid: false, message: 'Please enter a valid 6-digit Indian postal code.' });
      return;
    }
    setPincodeStatus({ valid: true, message: 'Available for Armored Vault Express Transit: Delivery in 2–4 Business Days!' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      
      {/* Top Breadcrumb Navigation */}
      <nav className="w-full bg-[#FAF7F2] py-3.5 border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-stone-500 uppercase tracking-wider text-[11px] overflow-x-auto">
            <Link to="/" className="hover:text-gold-700 transition-colors">Home</Link>
            <span className="text-stone-300">/</span>
            <Link to={`/category/${product.category?.toLowerCase() || 'all'}`} className="hover:text-gold-700 transition-colors">
              {product.category || 'Jewellery'}
            </Link>
            <span className="text-stone-300">/</span>
            <span className="text-stone-900 font-semibold truncate max-w-[240px]">{product.name}</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="text-emerald-800 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {product.stock_quantity > 5 ? 'In Stock • Ready for Insured Dispatch' : 'Limited Edition • Few Left'}
            </span>
          </div>
        </div>
      </nav>

      {/* Main Split Layout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          
          {/* Gallery Column (7 cols) with Loupe Zoom */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            
            <ProductImageZoom
              images={uniqueImages}
              activeImage={activeImageIdx}
              onActiveImageChange={setActiveImageIdx}
              product={product}
              productName={product.name}
              extraTopRight={
                <button
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  aria-label="Toggle Wishlist"
                  className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-stone-700 shadow-luxury-sm hover:scale-105 transition"
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-stone-700'}`} />
                </button>
              }
            />

            {/* Thumbnail Gallery Strip */}
            {uniqueImages.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 pt-2">
                {uniqueImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative aspect-square rounded-2xl overflow-hidden bg-[#FAF7F2] border transition-all duration-200 ${
                      activeImageIdx === idx
                        ? 'border-gold-500 ring-2 ring-gold-400/40 shadow-luxury-sm scale-[1.02]'
                        : 'border-stone-200/80 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust Certification Badges */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-stone-200/80 text-center">
              <div className="p-3 rounded-xl bg-white border border-stone-200/80 flex flex-col items-center">
                <Droplets className="w-4 h-4 text-gold-600 mb-1" />
                <span className="text-[11px] font-semibold text-stone-900">100% Waterproof</span>
                <span className="text-[10px] text-stone-500">Wear in shower & pool</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-stone-200/80 flex flex-col items-center">
                <ShieldCheck className="w-4 h-4 text-gold-600 mb-1" />
                <span className="text-[11px] font-semibold text-stone-900">Lifetime Anti-Tarnish</span>
                <span className="text-[10px] text-stone-500">Advanced Anti-Tarnish Coat</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-stone-200/80 flex flex-col items-center">
                <Award className="w-4 h-4 text-gold-600 mb-1" />
                <span className="text-[11px] font-semibold text-stone-900">316L Surgical Steel</span>
                <span className="text-[10px] text-stone-500">Hypoallergenic assurance</span>
              </div>
            </div>

          </div>

          {/* Details & Selection Column (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-gold-700 tracking-wider">
                  Haute Atelier Collection
                </span>
                <span className="text-stone-300">•</span>
                <div className="flex items-center gap-1 text-gold-600 text-xs">
                  <Star className="w-3.5 h-3.5 fill-gold-500 text-gold-500" />
                  <span className="font-bold text-stone-900">4.9</span>
                  <span className="text-stone-500 font-normal">(128 Atelier Reviews)</span>
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 leading-snug mb-3">
                {product.name}
              </h1>

              {/* Price Banner */}
              <div className="flex items-baseline gap-3 pb-5 border-b border-stone-200/80">
                <span className="text-3xl font-bold text-stone-900 font-serif tabular-nums">
                  {formatINR(product.price)}
                </span>
                {product.compare_at_price > product.price && (
                  <>
                    <span className="text-base text-stone-400 line-through tabular-nums">
                      {formatINR(product.compare_at_price)}
                    </span>
                    <span className="bg-white/95 text-stone-900 border border-stone-200/80 shadow-sm backdrop-blur-sm text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      Save {discountPct}%
                    </span>
                  </>
                )}
              </div>

              {/* Material Highlights Spec Grid */}
              <div className="grid grid-cols-2 gap-2.5 my-6 text-[11px]">
                <div className="p-3 rounded-xl bg-white border border-stone-200/80">
                  <span className="text-stone-500 block text-[10px] uppercase tracking-wider">Plating</span>
                  <strong className="text-stone-900 font-semibold">{product.plating || 'Anti-Tarnish Gold Polish'}</strong>
                </div>
                <div className="p-3 rounded-xl bg-white border border-stone-200/80">
                  <span className="text-stone-500 block text-[10px] uppercase tracking-wider">Base Material</span>
                  <strong className="text-stone-900 font-semibold">{product.material || 'Skin-Safe Brass / Alloy'}</strong>
                </div>
                <div className="p-3 rounded-xl bg-white border border-stone-200/80">
                  <span className="text-stone-500 block text-[10px] uppercase tracking-wider">Stones</span>
                  <strong className="text-stone-900 font-semibold">{product.stones || 'Sparkling Austrian CZ'}</strong>
                </div>
                <div className="p-3 rounded-xl bg-white border border-stone-200/80">
                  <span className="text-stone-500 block text-[10px] uppercase tracking-wider">Assurance</span>
                  <strong className="text-emerald-800 font-semibold">100% Waterproof & Anti-Tarnish</strong>
                </div>
              </div>

              {/* Custom Attributes (if defined) */}
              {Array.isArray(product.attributes) && product.attributes.length > 0 && (
                <div className="mb-6 p-4 rounded-2xl bg-white border border-stone-200/80">
                  <h4 className="text-[11px] font-bold text-stone-900 uppercase tracking-wider mb-2.5">
                    Product Specifications
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {product.attributes.map((attr, idx) => (
                      <div key={idx} className="flex flex-col py-1 border-b border-stone-100 last:border-b-0">
                        <span className="text-[10px] text-stone-400 uppercase tracking-wider">{attr.name}</span>
                        <span className="font-semibold text-stone-800">{attr.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Polish / Finish Selector */}
              <div className="mb-6">
                <label className="text-[11px] font-semibold text-stone-900 uppercase tracking-wider block mb-2">
                  Finish Polish: <span className="text-gold-700 font-normal">{selectedFinish}</span>
                </label>
                <div className="flex gap-2">
                  {['Anti-Tarnish Gold Polish', 'Silver Polish', 'Rose Gold Polish'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setSelectedFinish(f)}
                      className={`text-xs px-4 py-2.5 rounded-xl border transition-all duration-200 font-medium ${
                        selectedFinish === f
                          ? 'border-gold-500 bg-gold-500/10 text-stone-950 font-bold shadow-luxury-sm'
                          : 'border-stone-200/80 bg-white text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ring Size Selector if ring_sizes exist */}
              {product.ring_sizes?.length ? (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11px] font-semibold text-stone-900 uppercase tracking-wider">
                      Indian Standard Ring Size:
                    </label>
                    <button
                      onClick={() => setIsSizeGuideOpen(true)}
                      className="text-xs text-gold-700 hover:text-gold-800 font-semibold flex items-center gap-1"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      Size Guide
                    </button>
                  </div>
                  <div className="flex gap-2">
                    {product.ring_sizes.map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(`Size ${sz}`)}
                        className={`w-11 h-11 rounded-xl border text-xs font-bold transition-all duration-200 flex items-center justify-center ${
                          selectedSize === `Size ${sz}`
                            ? 'border-stone-900 bg-stone-900 text-white shadow-luxury-sm'
                            : 'border-stone-200/80 bg-white text-stone-800 hover:border-gold-400'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Bangle / Custom Sizes Selector */}
              {(product.bangle_sizes?.length || (product.sizes?.length && !product.ring_sizes?.length)) ? (
                <div className="mb-6">
                  <label className="text-[11px] font-semibold text-stone-900 uppercase tracking-wider block mb-2">
                    Select Size / Fit:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(product.bangle_sizes || product.sizes).map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(`Size ${sz}`)}
                        className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all duration-200 flex items-center justify-center ${
                          selectedSize === `Size ${sz}`
                            ? 'border-stone-900 bg-stone-900 text-white shadow-luxury-sm'
                            : 'border-stone-200/80 bg-white text-stone-800 hover:border-gold-400'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Velvet Packaging Addon */}
              <div 
                onClick={() => setHasGiftBox(!hasGiftBox)}
                className="bg-white p-4 rounded-2xl border border-stone-200/80 flex items-start justify-between gap-3 cursor-pointer mb-6 hover:border-gold-400 transition-all duration-200"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={hasGiftBox}
                    onChange={(e) => setHasGiftBox(e.target.checked)}
                    className="mt-0.5 rounded text-gold-600 focus:ring-gold-500 w-4 h-4 accent-gold-500"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-gold-600" />
                      Handcrafted Midnight Velvet Jewel Box Included
                    </h4>
                    <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed font-light">
                      Wax-sealed certificate portfolio detailing individual anti-tarnish warranty and master setter signatures.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-gold-700 shrink-0 tabular-nums">+₹99</span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-3.5 rounded-full bg-white border border-stone-900 text-stone-900 font-semibold text-xs uppercase tracking-wider hover:bg-stone-50 transition-all duration-200 shadow-luxury-sm active:scale-95"
                >
                  Add to Bag
                </button>
                <button
                  onClick={handleBuyNow}
                  className="flex-1 py-3.5 rounded-full bg-stone-900 hover:bg-gold-500 text-white hover:text-stone-950 font-semibold text-xs uppercase tracking-wider transition-all duration-200 shadow-luxury hover:shadow-luxury-hover active:scale-95 tabular-nums"
                >
                  Acquire Now • {formatINR(product.price + (hasGiftBox ? 99 : 0))}
                </button>
              </div>

              {/* Pincode Estimator */}
              <div className="pt-4 border-t border-stone-200/80">
                <label className="text-[10px] uppercase font-semibold tracking-wider text-stone-500 block mb-1.5">
                  Verify Armored Vault Express Dispatch:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter 6-digit Pincode (e.g. 110001)"
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200/80 bg-white text-xs text-stone-900 focus:border-gold-500 outline-none flex-1 font-mono"
                  />
                  <button
                    onClick={handleCheckPincode}
                    className="px-5 py-2.5 rounded-xl bg-stone-900 text-white hover:bg-gold-500 hover:text-stone-950 font-semibold text-xs transition-all duration-200"
                  >
                    Check
                  </button>
                </div>
                {pincodeStatus && (
                  <p className={`text-xs mt-2 font-medium ${pincodeStatus.valid ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {pincodeStatus.message}
                  </p>
                )}
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* Smart Recommendations: Frequently Paired Together */}
      {relatedProducts.length > 0 && (
        <section className="py-16 bg-white border-t border-stone-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Curated Pairings & Recommendations
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-1 font-light">
                Complementary jewellery designed to wear together
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Ring Size Guide Modal */}
      <RingSizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />

    </div>
  );
}
