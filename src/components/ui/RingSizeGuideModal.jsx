import { X, Sparkles } from 'lucide-react';

const INDIAN_RING_SIZES = [
  { size: "10", innerDiameterMm: "15.9 mm", circumferenceMm: "50.0 mm" },
  { size: "12", innerDiameterMm: "16.5 mm", circumferenceMm: "51.8 mm" },
  { size: "14", innerDiameterMm: "17.2 mm", circumferenceMm: "54.0 mm" },
  { size: "16", innerDiameterMm: "17.8 mm", circumferenceMm: "56.0 mm" },
  { size: "18", innerDiameterMm: "18.5 mm", circumferenceMm: "58.0 mm" },
  { size: "20", innerDiameterMm: "19.1 mm", circumferenceMm: "60.0 mm" },
];

export default function RingSizeGuideModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gold-200">
        
        <div className="flex items-center justify-between pb-3 border-b border-gold-100 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gold-600" />
            <h3 className="font-serif font-bold text-lg text-heading">Indian Standard Ring Size Guide</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-muted hover:text-heading">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-body mb-4 leading-relaxed">
          Wrap a thin strip of paper or thread around the base of your finger, mark where it overlaps, and measure the length in millimeters against a ruler.
        </p>

        <div className="overflow-x-auto rounded-xl border border-gold-100">
          <table className="w-full text-xs text-left">
            <thead className="bg-gold-50 text-gold-900 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-2.5">Indian Size</th>
                <th className="p-2.5">Inner Diameter (mm)</th>
                <th className="p-2.5">Finger Circumference (mm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-50 text-body">
              {INDIAN_RING_SIZES.map((row) => (
                <tr key={row.size} className="hover:bg-gold-50/50">
                  <td className="p-2.5 font-bold text-heading">Size {row.size}</td>
                  <td className="p-2.5">{row.innerDiameterMm}</td>
                  <td className="p-2.5">{row.circumferenceMm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 p-3 rounded-xl bg-gold-50/70 border border-gold-200/60 text-[11px] text-gold-900">
          <strong>💡 Sizing Tip:</strong> If your knuckle is significantly larger than the base of your finger, choose the larger size so the ring slides over smoothly.
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-gold-600 transition"
        >
          Got It
        </button>

      </div>
    </div>
  );
}
