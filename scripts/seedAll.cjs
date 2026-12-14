const fs = require('fs');
const crypto = require('crypto');

async function main() {
  const sa = JSON.parse(fs.readFileSync('serviceAccountKey.json', 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  
  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now
  };

  function base64url(obj) {
    return Buffer.from(JSON.stringify(obj)).toString('base64url');
  }

  const unsignedToken = base64url(header) + '.' + base64url(payload);
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsignedToken);
  const signature = signer.sign(sa.private_key, 'base64url');
  const jwt = unsignedToken + '.' + signature;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    })
  });
  const tokenData = await tokenRes.json();
  const token = tokenData.access_token;
  console.log('Admin token acquired!');

  const rootUrl = 'https://firestore.googleapis.com/v1/projects/delightjewellery-bc1e6/databases/default/documents';

  // 1. Seed Categories
  const categories = [
    {
      id: 'earrings',
      name: 'Earrings',
      slug: 'earrings',
      description: 'Jhumkas, Studs, Drops & Daily Hoops',
      sort_order: 1,
      is_active: true,
      image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'necklaces',
      name: 'Necklaces',
      slug: 'necklaces',
      description: 'Chokers, Chains & Royal Bridal Sets',
      sort_order: 2,
      is_active: true,
      image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'bangles',
      name: 'Bangles',
      slug: 'bangles',
      description: 'Kadas, Cuffs & Designer Bangles',
      sort_order: 3,
      is_active: true,
      image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'bracelets',
      name: 'Bracelets',
      slug: 'bracelets',
      description: 'Tennis Bracelets & Minimalist Charms',
      sort_order: 4,
      is_active: true,
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'rings',
      name: 'Rings',
      slug: 'rings',
      description: 'Solitaire Statement Rings & Bands',
      sort_order: 5,
      is_active: true,
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80'
    }
  ];

  for (const cat of categories) {
    const fields = {
      name: { stringValue: cat.name },
      slug: { stringValue: cat.slug },
      description: { stringValue: cat.description },
      sort_order: { integerValue: String(cat.sort_order) },
      is_active: { booleanValue: cat.is_active },
      image: { stringValue: cat.image }
    };
    const res = await fetch(`${rootUrl}/categories/${cat.id}`, {
      method: 'PATCH',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ fields })
    });
    console.log(`Category "${cat.name}" status:`, res.status);
  }

  // 2. Seed Hero Carousel Banners
  const banners = [
    {
      id: 'banner_sovereign',
      title: 'The Sovereign Solitaire & Polki Edit',
      subtitle: 'Premium Anti-Tarnish Artificial Jewellery & Handcrafted Designer Suites',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBlAcFF-VS54opOWSLemRAytRjA5cPDg9gF-dHgjEuXte3Lp22FhvsOSrdLr2cdewZVg6l9QwAypH0lxvUlGLyey88B6AnadaqM-TNR8DfcbyBBqU7Tk56JvEv-u2d2A6ODS2ywX1xecvoOh7KWdB39qy7kf8w0FTvu4kJQqO9pyWNubKcAW1V54AH3Bde6_Ihz_GGFHhN3P0fOF01s2lb-sr_BGtRXuWUDIpEq5ub-W6hTb71HU8Aj',
      link: '/category/necklaces',
      order: 1,
      is_active: true
    },
    {
      id: 'banner_kundan',
      title: 'Handcrafted Royal Kundan Choker Sets',
      subtitle: 'Authentic Meenakari Reverse Foil Enamel & Radiant Emerald Bead Tassels',
      image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1600&q=85',
      link: '/category/necklaces',
      order: 2,
      is_active: true
    }
  ];

  for (const b of banners) {
    const fields = {
      title: { stringValue: b.title },
      subtitle: { stringValue: b.subtitle },
      image: { stringValue: b.image },
      link: { stringValue: b.link },
      order: { integerValue: String(b.order) },
      is_active: { booleanValue: b.is_active }
    };
    const res = await fetch(`${rootUrl}/carousel/${b.id}`, {
      method: 'PATCH',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ fields })
    });
    console.log(`Banner "${b.id}" status:`, res.status);
  }

  // 3. Seed Settings
  const settingsFields = {
    store_name: { stringValue: 'Delight Jewellery' },
    phone: { stringValue: '+91 98765 43210' },
    email: { stringValue: 'care@delightjewellery.com' },
    free_shipping_threshold: { integerValue: '499' },
    instant_upi_discount: { integerValue: '50' },
    announcement_enabled: { booleanValue: true },
    announcement_text: { stringValue: '✨ Anti-Tarnish & Waterproof Luxury Jewellery | Pan-India Free Delivery Above ₹499' },
    announcement_link: { stringValue: '/offers' },
    maintenance_mode: { booleanValue: false },
    cod_enabled: { booleanValue: true }
  };
  const settingsRes = await fetch(`${rootUrl}/settings/general`, {
    method: 'PATCH',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ fields: settingsFields })
  });
  console.log('Settings general status:', settingsRes.status);
  console.log('ALL STARTER DATA SEEDED SUCCESSFULLY TO FIRESTORE!');
}

main().catch(console.error);

