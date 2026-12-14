import { Sparkles, ShieldCheck, Heart, Award } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen bg-background py-12 sm:py-16">
      <div className="container mx-auto max-w-3xl">
        <div className="text-center mb-12">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-600 uppercase mb-2">Our Craftsmanship Story</p>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-heading">About Delight Jewellery</h1>
          <p className="text-sm text-body mt-3">Redefining fashion jewellery for the modern Indian woman.</p>
        </div>

        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-gold-100 shadow-sm space-y-6 text-sm text-body leading-relaxed">
          <p>
            At <strong>Delight Jewellery</strong>, we believe luxury should be an everyday ritual, not reserved only for locker vaults. Founded with a vision to deliver tarnish-free, sweatproof, and skin-friendly fashion jewellery, we bridge the gap between expensive solid gold and fast fashion pieces that quickly lose their shine.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
            <div className="p-4 rounded-2xl bg-gold-50/60 border border-gold-100 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-heading text-xs">PVD Gold Vacuum Plating</h4>
                <p className="text-xs text-muted">10x thicker than standard electroplating to prevent fading.</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-gold-50/60 border border-gold-100 flex items-start gap-3">
              <Award className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-heading text-xs">316L Surgical Steel</h4>
                <p className="text-xs text-muted">Lead-free & nickel-free for hypoallergenic wear on Indian skin.</p>
              </div>
            </div>
          </div>

          <p>
            Whether it’s our minimal daily wear chains, featherlight chunky gold hoops, or grand wedding chokers handcrafted by generational artisans in Rajasthan, every piece undergoes multi-stage quality inspections before shipping to your door.
          </p>
        </div>
      </div>
    </div>
  );
}
