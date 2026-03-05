import { Router } from 'express';
import db from '../db.js';

const router = Router();

/**
 * Score a jewelry item based on preferences and client history.
 * Returns { score, reasons[] }
 */
function scoreItem(item, preferences, purchasedCategories, purchasedMaterials) {
  let score = 0;
  const reasons = [];

  // Unavailable items get a large penalty but are not excluded entirely
  if (!item.is_available) {
    score -= 50;
  }

  // Base scores from intrinsic quality signals
  score += item.rating * 10;
  score += item.popularity_score * 0.5;

  // Preference: category match
  if (preferences.categories && preferences.categories.length > 0) {
    if (preferences.categories.includes(item.category)) {
      score += 40;
      reasons.push(`Matches your preferred category: ${item.category}`);
    }
  }

  // Preference: material match
  if (preferences.materials && preferences.materials.length > 0) {
    if (preferences.materials.includes(item.material)) {
      score += 30;
      reasons.push(`Made from your preferred material: ${item.material}`);
    }
  }

  // Preference: maxPrice gate (hard filter applied before scoring, but also reward budget-friendliness)
  if (preferences.maxPrice !== undefined && item.price <= preferences.maxPrice) {
    const budgetHeadroom = preferences.maxPrice - item.price;
    score += Math.min(20, budgetHeadroom / preferences.maxPrice * 20);
    reasons.push(`Within your budget of $${preferences.maxPrice.toLocaleString('en-US')}`);
  }

  // Preference: style keywords in name or description
  if (preferences.style) {
    const styleKeyword = preferences.style.toLowerCase();
    const haystack = `${item.name} ${item.description ?? ''}`.toLowerCase();
    if (haystack.includes(styleKeyword)) {
      score += 25;
      reasons.push(`Matches your style preference: "${preferences.style}"`);
    }
  }

  // Order-history affinity: category
  if (purchasedCategories.has(item.category)) {
    score += 20;
    reasons.push(`Based on your past purchases in ${item.category}`);
  }

  // Order-history affinity: material
  if (purchasedMaterials.has(item.material)) {
    score += 15;
    reasons.push(`Matches materials you've purchased before (${item.material})`);
  }

  // Highly-rated fallback reason
  if (reasons.length === 0) {
    if (item.rating >= 4.7) {
      reasons.push(`Top-rated piece with ${item.rating} stars`);
    } else if (item.popularity_score >= 80) {
      reasons.push(`One of our most popular pieces`);
    } else {
      reasons.push(`Recommended based on overall quality`);
    }
  }

  return { score, reason: reasons[0] };
}

// POST /api/recommendations
router.post('/', (req, res) => {
  const { clientId, preferences = {} } = req.body;

  if (!clientId) {
    return res.status(400).json({ success: false, error: 'clientId is required' });
  }

  try {
    // Build candidate pool — apply hard maxPrice filter early
    let query = 'SELECT * FROM jewelry_items WHERE 1=1';
    const params = [];

    if (preferences.maxPrice !== undefined) {
      query += ' AND price <= ?';
      params.push(Number(preferences.maxPrice));
    }

    let candidates = db.prepare(query).all(...params);

    // Gather client's order history for affinity signals
    const orderHistory = db.prepare(`
      SELECT DISTINCT j.category, j.material
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      JOIN jewelry_items j ON j.id = oi.jewelry_item_id
      WHERE o.client_id = ?
    `).all(clientId);

    const purchasedCategories = new Set(orderHistory.map((r) => r.category));
    const purchasedMaterials = new Set(orderHistory.map((r) => r.material));

    // Normalise preferences arrays
    const normPrefs = {
      categories: Array.isArray(preferences.categories) ? preferences.categories : [],
      materials: Array.isArray(preferences.materials) ? preferences.materials : [],
      maxPrice: preferences.maxPrice !== undefined ? Number(preferences.maxPrice) : undefined,
      style: preferences.style ?? null,
    };

    // Score and sort
    const scored = candidates
      .map((item) => {
        const { score, reason } = scoreItem(item, normPrefs, purchasedCategories, purchasedMaterials);
        return { ...item, _score: score, reason };
      })
      .sort((a, b) => b._score - a._score);

    // Return top 4–6 available items, falling back to unavailable if needed
    const available = scored.filter((i) => i.is_available);
    const topPicks = available.slice(0, 6);

    // If fewer than 4 available, pad with unavailable (marked accordingly)
    if (topPicks.length < 4) {
      const unavailable = scored.filter((i) => !i.is_available);
      topPicks.push(...unavailable.slice(0, 4 - topPicks.length));
    }

    const result = topPicks.slice(0, 6).map(({ _score, ...item }) => item);

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
