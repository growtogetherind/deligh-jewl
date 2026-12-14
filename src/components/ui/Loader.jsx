import { Sparkles } from 'lucide-react';

export default function Loader({ text = "Loading exquisite pieces..." }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4">
      <div className="relative flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-2 border-gold-200 border-t-gold-500 animate-spin" />
        <Sparkles className="w-5 h-5 text-gold-500 absolute animate-pulse" />
      </div>
      <p className="text-xs uppercase tracking-widest text-gold-700 font-medium">{text}</p>
    </div>
  );
}
