import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/inventory
router.get('/', (req, res) => {
  const { category, material, minPrice, maxPrice, available, search } = req.query;

  let query = 'SELECT * FROM jewelry_items WHERE 1=1';
  const params = [];

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  if (material) {
    query += ' AND material = ?';
    params.push(material);
  }

  if (minPrice !== undefined) {
    query += ' AND price >= ?';
    params.push(Number(minPrice));
  }

  if (maxPrice !== undefined) {
    query += ' AND price <= ?';
    params.push(Number(maxPrice));
  }

  if (available !== undefined) {
    query += ' AND is_available = ?';
    params.push(available === 'true' ? 1 : 0);
  }

  if (search) {
    query += ' AND (name LIKE ? OR description LIKE ? OR category LIKE ? OR material LIKE ? OR stone_type LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term, term, term);
  }

  query += ' ORDER BY popularity_score DESC, rating DESC';

  try {
    const items = db.prepare(query).all(...params);
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
