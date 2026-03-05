import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db.js';

const router = Router();

// GET /api/bag?clientId=xxx
router.get('/', (req, res) => {
  const { clientId } = req.query;

  if (!clientId) {
    return res.status(400).json({ success: false, error: 'clientId query parameter is required' });
  }

  try {
    const items = db.prepare(`
      SELECT
        b.id,
        b.client_id,
        b.qty,
        b.added_at,
        j.id            AS jewelry_item_id,
        j.name,
        j.description,
        j.category,
        j.material,
        j.stone_type,
        j.price,
        j.image_url,
        j.is_available,
        j.rating,
        j.popularity_score
      FROM bag_items b
      JOIN jewelry_items j ON j.id = b.jewelry_item_id
      WHERE b.client_id = ?
      ORDER BY b.added_at DESC
    `).all(clientId);

    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/bag/items
router.post('/items', (req, res) => {
  const { clientId, jewelryItemId, qty } = req.body;

  if (!clientId || !jewelryItemId) {
    return res.status(400).json({ success: false, error: 'clientId and jewelryItemId are required' });
  }

  const quantity = Number(qty) || 1;

  try {
    // Check item exists
    const jewelry = db.prepare('SELECT id FROM jewelry_items WHERE id = ?').get(jewelryItemId);
    if (!jewelry) {
      return res.status(404).json({ success: false, error: 'Jewelry item not found' });
    }

    // Check if already in bag
    const existing = db.prepare(
      'SELECT id, qty FROM bag_items WHERE client_id = ? AND jewelry_item_id = ?'
    ).get(clientId, jewelryItemId);

    if (existing) {
      db.prepare('UPDATE bag_items SET qty = ? WHERE id = ?').run(existing.qty + quantity, existing.id);
      const updated = db.prepare('SELECT * FROM bag_items WHERE id = ?').get(existing.id);
      return res.json({ success: true, data: updated });
    }

    const id = uuidv4();
    const added_at = new Date().toISOString();
    db.prepare(
      'INSERT INTO bag_items (id, client_id, jewelry_item_id, qty, added_at) VALUES (?, ?, ?, ?, ?)'
    ).run(id, clientId, jewelryItemId, quantity, added_at);

    const created = db.prepare('SELECT * FROM bag_items WHERE id = ?').get(id);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/bag/items/:itemId
router.put('/items/:itemId', (req, res) => {
  const { itemId } = req.params;
  const { qty } = req.body;

  if (qty === undefined || Number(qty) < 1) {
    return res.status(400).json({ success: false, error: 'qty must be a positive integer' });
  }

  try {
    const existing = db.prepare('SELECT id FROM bag_items WHERE id = ?').get(itemId);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Bag item not found' });
    }

    db.prepare('UPDATE bag_items SET qty = ? WHERE id = ?').run(Number(qty), itemId);
    const updated = db.prepare('SELECT * FROM bag_items WHERE id = ?').get(itemId);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/bag/items/:itemId
router.delete('/items/:itemId', (req, res) => {
  const { itemId } = req.params;

  try {
    const existing = db.prepare('SELECT id FROM bag_items WHERE id = ?').get(itemId);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Bag item not found' });
    }

    db.prepare('DELETE FROM bag_items WHERE id = ?').run(itemId);
    res.json({ success: true, message: 'Item removed from bag' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
