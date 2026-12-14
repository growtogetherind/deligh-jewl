// src/lib/csvParser.js
// Robust CSV parser and generator for Delight Jewellery bulk catalog import

export const parseCSV = (text) => {
  if (!text || typeof text !== 'string') return [];

  const lines = [];
  let row = [];
  let inQuotes = false;
  let entry = '';

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        entry += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(entry.trim());
      entry = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      row.push(entry.trim());
      if (row.some(cell => cell.length > 0)) {
        lines.push(row);
      }
      row = [];
      entry = '';
    } else {
      entry += char;
    }
  }

  if (entry.length > 0 || row.length > 0) {
    row.push(entry.trim());
    if (row.some(cell => cell.length > 0)) {
      lines.push(row);
    }
  }

  if (lines.length < 2) return [];

  const headers = lines[0].map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const dataRows = lines.slice(1);

  const findIndex = (aliases) => {
    return headers.findIndex(h => aliases.some(alias => h.includes(alias)));
  };

  const nameIdx = findIndex(['productname', 'title', 'name', 'itemname']);
  const catIdx = findIndex(['category', 'cat']);
  const subCatIdx = findIndex(['subcategory', 'style', 'subcat']);
  const priceIdx = findIndex(['sellingprice', 'price', 'retailprice', 'offerprice']);
  const mrpIdx = findIndex(['mrpprice', 'mrpprice', 'compareatprice', 'originalprice', 'mrp']);
  const stockIdx = findIndex(['stockquantity', 'stock', 'qty', 'quantity']);
  const materialIdx = findIndex(['basematerial', 'material', 'metal']);
  const platingIdx = findIndex(['platingpolish', 'plating', 'polish', 'finish']);
  const stonesIdx = findIndex(['stonesembellishments', 'stones', 'stone', 'gemstone']);
  const imageIdx = findIndex(['mainimageurl', 'imageurl', 'image', 'photo', 'picture']);
  const descIdx = findIndex(['description', 'desc', 'details']);
  const tagsIdx = findIndex(['tags', 'keywords']);
  const sizesIdx = findIndex(['sizes', 'size', 'ringsizes', 'banglesizes']);
  const antiTarnishIdx = findIndex(['antitarnish', 'tarnish']);
  const waterproofIdx = findIndex(['waterproof', 'water']);

  const parsedProducts = [];

  for (const r of dataRows) {
    const name = nameIdx !== -1 ? r[nameIdx] : r[0];
    const rawPrice = priceIdx !== -1 ? r[priceIdx] : '';
    const price = parseFloat(String(rawPrice || '').replace(/[^0-9.]/g, ''));

    // Skip empty rows without valid title or price
    if (!name || isNaN(price) || price <= 0) continue;

    const rawMrp = mrpIdx !== -1 ? r[mrpIdx] : '';
    const compareAtPrice = parseFloat(String(rawMrp || '').replace(/[^0-9.]/g, '')) || 0;

    const category = catIdx !== -1 && r[catIdx] ? r[catIdx] : 'Earrings';
    const subCategory = subCatIdx !== -1 && r[subCatIdx] ? r[subCatIdx] : '';
    const stockQuantity = stockIdx !== -1 ? parseInt(r[stockIdx], 10) || 50 : 50;
    const material = materialIdx !== -1 && r[materialIdx] ? r[materialIdx] : '316L Surgical Stainless Steel';
    const plating = platingIdx !== -1 && r[platingIdx] ? r[platingIdx] : 'Anti-Tarnish Luxe Gold Polish';
    const stones = stonesIdx !== -1 && r[stonesIdx] ? r[stonesIdx] : 'Sparkling Austrian CZ';
    const image = imageIdx !== -1 && r[imageIdx] ? r[imageIdx] : 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80';
    const description = descIdx !== -1 && r[descIdx] ? r[descIdx] : 'Handcrafted luxury anti-tarnish fashion jewellery designed for everyday elegance.';
    const rawTags = tagsIdx !== -1 && r[tagsIdx] ? r[tagsIdx] : '';
    const tags = rawTags ? rawTags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean) : [category.toLowerCase(), 'anti-tarnish', 'waterproof'];
    
    const rawSizes = sizesIdx !== -1 && r[sizesIdx] ? r[sizesIdx] : '';
    const sizes = rawSizes ? rawSizes.split(',').map(s => s.trim()).filter(Boolean) : [];

    const isAntiTarnish = antiTarnishIdx !== -1 && r[antiTarnishIdx] ? !r[antiTarnishIdx].toLowerCase().includes('no') : true;
    const isWaterproof = waterproofIdx !== -1 && r[waterproofIdx] ? !r[waterproofIdx].toLowerCase().includes('no') : true;

    parsedProducts.push({
      name: name.trim(),
      price,
      compare_at_price: compareAtPrice > price ? compareAtPrice : Math.round(price * 1.8),
      category: category.trim(),
      sub_category: subCategory.trim(),
      stock_quantity: stockQuantity,
      material: material.trim(),
      plating: plating.trim(),
      stones: stones.trim(),
      image: image.trim(),
      images: [image.trim()],
      description: description.trim(),
      tags,
      sizes,
      ring_sizes: category.toLowerCase().includes('ring') ? (sizes.length ? sizes : ['12', '14', '16', '18']) : [],
      bangle_sizes: category.toLowerCase().includes('bangle') ? (sizes.length ? sizes : ['2.4', '2.6', '2.8']) : [],
      anti_tarnish: isAntiTarnish,
      waterproof: isWaterproof,
      hypoallergenic: true,
      warranty: 'Lifetime Anti-Tarnish Guarantee',
      is_featured: true,
      is_new: true,
      is_bestseller: true
    });
  }

  return parsedProducts;
};

export const downloadCsvTemplate = () => {
  const headers = [
    'Product Name',
    'Category',
    'Sub Category',
    'Selling Price',
    'MRP Price',
    'Stock Quantity',
    'Base Material',
    'Plating / Polish',
    'Stones / Embellishments',
    'Anti Tarnish (Yes/No)',
    'Waterproof (Yes/No)',
    'Warranty Assurance',
    'Sizes',
    'Main Image URL',
    'Description',
    'Tags'
  ];

  const sampleRows = [
    [
      '"Parisian Bold Chunky Hoop Earrings"',
      '"Earrings"',
      '"Hoops"',
      '499',
      '999',
      '75',
      '"316L Surgical Stainless Steel"',
      '"18K Anti-Tarnish Luxe Gold Polish"',
      '"None"',
      '"Yes"',
      '"Yes"',
      '"Lifetime Anti-Tarnish Guarantee"',
      '""',
      '"https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80"',
      '"Lightweight hollow design for all-day comfort without earlobe pulling. Secure click-top clasp."',
      '"earrings, chunky hoops, anti-tarnish, western, daily wear"'
    ],
    [
      '"Aurora Anti-Tarnish Pendant Necklace"',
      '"Necklaces"',
      '"Pendants"',
      '799',
      '1499',
      '50',
      '"316L Surgical Stainless Steel"',
      '"18K PVD Real Gold Polish"',
      '"Austrian Solitaire CZ"',
      '"Yes"',
      '"Yes"',
      '"Lifetime Anti-Tarnish Guarantee"',
      '""',
      '"https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80"',
      '"Dainty everyday pendant with an iridescent round-cut center stone set on a sturdy cable chain."',
      '"necklaces, pendants, solitaire, anti-tarnish, minimal"'
    ],
    [
      '"Heritage Jadau Kundan Openable Kada Pair"',
      '"Bangles"',
      '"Kadas"',
      '899',
      '1799',
      '40',
      '"High-Grade Brass Alloy"',
      '"Antique Micron Gold Finish"',
      '"Faceted Glass Kundan & Pearls"',
      '"Yes"',
      '"No"',
      '"1-Year Polish Assurance"',
      '"2.4, 2.6, 2.8"',
      '"https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80"',
      '"Pair of openable traditional screw-lock kadas adorned with intricate kundan stonework."',
      '"bangles, kadas, kundan, ethnic, wedding, festive"'
    ]
  ];

  const csvContent = [
    headers.join(','),
    ...sampleRows.map(r => r.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'delight_jewellery_products_template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

