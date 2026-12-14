// src/components/ui/InstagramUgcWall.jsx
// Community & customer love gallery (#DelightWomen) inspired by Rubans.

import { Star, Heart } from 'lucide-react';

const UGC_POSTS = [
  {
    name: 'Ananya Deshmukh',
    city: 'Mumbai',
    quote: 'Wore the Kundan choker to my sister’s sangeet and received non-stop compliments. Zero tarnish even after hours of dancing!',
    rating: 5,
    jewel: 'Royal Meenakari Choker Suite',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Ritu Sen',
    city: 'Bengaluru',
    quote: 'The 18K solid plating is legit waterproof! I haven’t taken off this solitaire ring in 3 months of daily dishwashing and gym.',
    rating: 5,
    jewel: '5A Solitaire Cushion Halo Ring',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Kavita Menon',
    city: 'Kochi',
    quote: 'Ordered under ₹999 everyday minimal hoops. The packaging was royal velvet and felt like I bought pure gold from a boutique.',
    rating: 5,
    jewel: 'Chunky 18K PVD Textured Hoops',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=500&q=80'
  },
  {
    name: 'Pooja Agarwal',
    city: 'Delhi',
    quote: 'Fast 2-day delivery to Delhi and the hallmark certification gave me total peace of mind. Truly value luxury!',
    rating: 5,
    jewel: 'Temple Gold Kada Bracelet',
    image: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=500&q=80'
  }
];

export default function InstagramUgcWall() {
  return (
    <section className="py-20 bg-white border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 tracking-tight">
            As Seen on You: #DelightWomen
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 font-light mt-2 max-w-lg mx-auto">
            Real customer moments, styling inspirations, and verified reviews from across India
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {UGC_POSTS.map((post, idx) => (
            <div
              key={idx}
              className="bg-[#FAF8F5] rounded-2xl overflow-hidden border border-stone-200/80 shadow-luxury-sm hover:shadow-luxury-hover hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              {/* Photo */}
              <div className="relative aspect-square w-full overflow-hidden bg-stone-200">
                <img
                  src={post.image}
                  alt={post.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=500&q=80';
                  }}
                />
                <div className="absolute bottom-3 left-3 bg-stone-900/80 backdrop-blur-sm text-gold-400 text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                  <Star className="w-3 h-3 fill-gold-400 text-gold-400" />
                  <span>Verified Buyer</span>
                </div>
              </div>

              {/* Review Text */}
              <div className="p-5 flex flex-col justify-between flex-grow space-y-3">
                <p className="text-xs text-stone-700 leading-relaxed font-light italic">
                  "{post.quote}"
                </p>

                <div className="pt-3 border-t border-stone-200/60">
                  <h4 className="text-xs font-bold text-stone-900">{post.name}</h4>
                  <p className="text-[10px] text-stone-500">{post.city} • <span className="text-gold-700 font-medium">{post.jewel}</span></p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
