export default function Privacy() {
  return (
    <div className="min-h-screen bg-background py-12 sm:py-16">
      <div className="container mx-auto max-w-3xl">
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-heading mb-6">Privacy Policy</h1>
        <div className="bg-white p-8 rounded-3xl border border-gold-100 shadow-sm text-xs sm:text-sm text-body leading-relaxed space-y-4">
          <p>
            Delight Jewellery is committed to safeguarding the privacy and personal data of our users in compliance with the Digital Personal Data Protection Act (DPDPA) of India.
          </p>
          <h3 className="font-bold font-serif text-heading text-base pt-2">Information We Collect</h3>
          <p>
            When you place an order, we collect your name, phone number, shipping address, and email for fulfillment, automated SMS dispatch alerts, and digital tax invoice issuance.
          </p>
          <h3 className="font-bold font-serif text-heading text-base pt-2">Payment Security</h3>
          <p>
            We do not store your bank account, credit card, or UPI PIN on our servers. All financial transactions are securely processed through PCI-DSS Level 1 compliant gateway partners like Razorpay.
          </p>
        </div>
      </div>
    </div>
  );
}
