// src/lib/recommendations.js
// Smart recommendation engine tailored for Delight Jewellery collections.

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'for', 'in', 'on', 'with', 'by', 'at', 'of',
  'jewellery', 'jewelry', 'gold', 'silver', 'diamond', 'luxury', 'collection',
  'edition', 'piece', 'hallmarked', 'classic', 'new', 'best', 'premium'
]);

function extractTokens(str = '') {
  if (!str || typeof str !== 'string') return [];
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length > 1 && !STOP_WORDS.has(token));
}

function getProductAffinityJitter(currentId = '', candidateId = '') {
  const combined = `${currentId}:${candidateId}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash << 5) - hash + combined.charCodeAt(i);
    hash |= 0;
  }
  return (Math.abs(hash) % 50) / 10;
}

export function calculateProductRelevance(currentProduct, candidate) {
  if (!currentProduct || !candidate) return 0;
  const currentId = currentProduct.id || currentProduct._id;
  const candidateId = candidate.id || candidate._id;
  if (currentId && candidateId && currentId === candidateId) return -1;

  let score = 0;

  // 1. Same category match (Rings, Necklaces, Bracelets, etc.)
  if (
    currentProduct.category &&
    candidate.category &&
    currentProduct.category.toLowerCase() === candidate.category.toLowerCase()
  ) {
    score += 45;
  }

  // 2. Same metal purity / type (e.g. 18K Yellow Gold, Platinum, Rose Gold)
  const currentMetal = (currentProduct.metal || currentProduct.selected_metal || '').toLowerCase();
  const candidateMetal = (candidate.metal || candidate.selected_metal || '').toLowerCase();
  if (currentMetal && candidateMetal && currentMetal === candidateMetal) {
    score += 25;
  }

  // 3. Similar price bracket (+/- 35%)
  const currentPrice = Number(currentProduct.price || 0);
  const candidatePrice = Number(candidate.price || 0);
  if (currentPrice > 0 && candidatePrice > 0) {
    const ratio = candidatePrice / currentPrice;
    if (ratio >= 0.65 && ratio <= 1.35) {
      score += 20;
    } else if (ratio >= 0.45 && ratio <= 1.8) {
      score += 10;
    }
  }

  // 4. Token overlap in title / tags
  const currentTokens = new Set(extractTokens(currentProduct.name || currentProduct.title || ''));
  const candidateTokens = extractTokens(candidate.name || candidate.title || '');
  let tokenMatches = 0;
  candidateTokens.forEach(t => {
    if (currentTokens.has(t)) tokenMatches++;
  });
  score += Math.min(tokenMatches * 8, 24);

  // 5. In stock bonus
  if (Number(candidate.stock_quantity ?? 1) > 0) {
    score += 5;
  }

  // 6. Deterministic jitter to break ties cleanly
  score += getProductAffinityJitter(currentId, candidateId);

  return score;
}

export function getRecommendedProducts(currentProduct, catalog = [], options = {}) {
  const { limit = 4, excludeIds = [] } = options;
  if (!currentProduct || !Array.isArray(catalog) || catalog.length === 0) {
    return [];
  }

  const currentId = currentProduct.id || currentProduct._id;
  const excludedSet = new Set([currentId, ...excludeIds].filter(Boolean));

  const scored = catalog
    .filter(item => {
      const id = item.id || item._id;
      return !excludedSet.has(id);
    })
    .map(candidate => ({
      product: candidate,
      score: calculateProductRelevance(currentProduct, candidate)
    }))
    .filter(entry => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(entry => entry.product);
}

