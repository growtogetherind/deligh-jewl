import { useState } from 'react';
import { Mail, Phone, MapPin, MessageCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    toast.success('Your message has been sent to our customer care team!');
  };

  return (
    <div className="min-h-screen bg-background py-12 sm:py-16">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-12">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-600 uppercase mb-2">We're Here For You</p>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-heading">Contact Customer Care</h1>
          <p className="text-sm text-body mt-2">Have a question regarding sizing, orders, or custom wedding styling?</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-8 sm:p-12 rounded-3xl border border-gold-100 shadow-sm">
          {/* Contact Details */}
          <div className="space-y-6">
            <h2 className="text-xl font-serif font-bold text-heading">Get in Touch</h2>
            <p className="text-xs text-body leading-relaxed">
              Our styling advisors and support executives are available Monday through Saturday from 10:00 AM to 7:00 PM IST.
            </p>

            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold-50 flex items-center justify-center text-gold-600 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-heading">Email Support</h4>
                  <p className="text-muted">care@delightjewellery.com</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold-50 flex items-center justify-center text-gold-600 shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-heading">Phone & WhatsApp</h4>
                  <p className="text-muted">+91 98765 43210</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-gold-50 flex items-center justify-center text-gold-600 shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-heading">Office & Studio</h4>
                  <p className="text-muted">Somatane / Pune, Maharashtra, India</p>
                </div>
              </div>
            </div>

            <a
              href="https://wa.me/919876543210"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition shadow-md"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat with us on WhatsApp</span>
            </a>
          </div>

          {/* Contact Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-xl font-serif font-bold text-heading mb-4">Send a Message</h2>
            <div>
              <label className="text-xs font-semibold text-heading block mb-1">Your Name</label>
              <input
                type="text"
                required
                placeholder="Pooja Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gold-200 focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-heading block mb-1">Email or Phone</label>
              <input
                type="text"
                required
                placeholder="name@gmail.com or 10-digit phone"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gold-200 focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-heading block mb-1">Message</label>
              <textarea
                required
                rows={4}
                placeholder="Ask about ring sizing, order dispatch, or bulk bridal gifting..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gold-200 focus:outline-none focus:border-gold-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-primary text-white text-xs font-bold hover:bg-gold-600 transition flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Message</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
