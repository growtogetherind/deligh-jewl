import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Sparkles, ArrowRight } from 'lucide-react';
import { getProducts } from '../../lib/firebase';
import { formatINR } from '../../lib/utils';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const fetchCatalog = async () => {
      const items = await getProducts();
      setProducts(items);
    };
    fetchCatalog();
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const q = query.toLowerCase().trim();
    const filtered = products.filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.material?.toLowerCase().includes(q) ||
      p.tags?.some(t => t.toLowerCase().includes(q))
    ).slice(0, 8);
    setResults(filtered);
  }, [query, products]);

  if (!isOpen) return null;

  const handleSelectProduct = (id) => {
    onClose();
    navigate(`/product/${id}`);
  };

  const quickPicks = [
    "Anti-Tarnish Necklace",
    "Chunky Gold Hoops",
    "Solitaire Ring",
    "Kundan Choker Set",
    "Under ₹999"
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gold-200 overflow-hidden">
        
        {/* Search Input Bar */}
        <div className="p-4 border-b border-gold-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-gold-500 shrink-0" />
          <input
            type="text"
            placeholder="Search rings, necklaces, hoops, anti-tarnish..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full text-base bg-transparent focus:outline-none text-heading placeholder:text-muted"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-full text-muted hover:text-heading hover:bg-gold-50 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 max-h-[70vh] overflow-y-auto">
          {query.trim() === '' ? (
            <div>
              <p className="text-xs uppercase tracking-wider text-muted font-semibold mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-gold-500" />
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {quickPicks.map((pick) => (
                  <button
                    key={pick}
                    onClick={() => setQuery(pick)}
                    className="text-xs px-3.5 py-1.5 rounded-full bg-gold-50 text-gold-800 border border-gold-200 hover:bg-gold-100 transition"
                  >
                    {pick}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="divide-y divide-gold-50">
              {results.map((product) => (
                <div
                  key={product.id}
                  onClick={() => handleSelectProduct(product.id)}
                  className="py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-gold-50/60 p-2 rounded-xl transition"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-12 h-12 object-cover rounded-lg border border-gold-100"
                    />
                    <div>
                      <h4 className="text-sm font-medium text-heading line-clamp-1">{product.name}</h4>
                      <p className="text-xs text-gold-600 font-semibold">{formatINR(product.price)}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted text-sm">
              No jewellery pieces found matching "{query}".
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
