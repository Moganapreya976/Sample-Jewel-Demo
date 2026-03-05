import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db.js';

const router = Router();

const VALID_STATUSES = ['PLACED', 'AUTHENTICATING', 'IN_WORKSHOP', 'SHIPPED', 'DELIVERED'];
const TAX_RATE = 0.08;

// GET /api/orders?clientId=xxx
router.get('/', (req, res) => {
  const { clientId } = req.query;

  if (!clientId) {
    return res.status(400).json({ success: false, error: 'clientId query parameter is required' });
  }

  try {
    const orders = db.prepare(
      'SELECT * FROM orders WHERE client_id = ? ORDER BY created_at DESC'
    ).all(clientId);

    const getOrderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');

    const result = orders.map((order) => ({
      ...order,
      items: getOrderItems.all(order.id),
    }));

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/orders
router.post('/', (req, res) => {
  const { clientId, items, address } = req.body;

  if (!clientId || !Array.isArray(items) || items.length === 0 || !address) {
    return res.status(400).json({
      success: false,
      error: 'clientId, items (non-empty array), and address are required',
    });
  }

  try {
    const getJewelry = db.prepare('SELECT * FROM jewelry_items WHERE id = ?');

    // Resolve each line item and compute subtotal (in cents to avoid floating-point drift)
    const resolvedItems = [];
    let subtotalCents = 0;

    for (const { jewelryItemId, qty } of items) {
      const jewelry = getJewelry.get(jewelryItemId);
      if (!jewelry) {
        return res.status(404).json({
          success: false,
          error: `Jewelry item ${jewelryItemId} not found`,
        });
      }

      const quantity = Number(qty) || 1;
      // Use integer cents arithmetic to avoid floating-point drift
      const lineTotalCents = Math.round(jewelry.price * 100) * quantity;
      subtotalCents += lineTotalCents;

      resolvedItems.push({
        id: uuidv4(),
        jewelry_item_id: jewelryItemId,
        name_snapshot: jewelry.name,
        price_snapshot: jewelry.price,
        qty: quantity,
        line_total: lineTotalCents / 100,
      });
    }

    const subtotal = subtotalCents / 100;
    const taxCents = Math.round(subtotalCents * TAX_RATE);
    const tax = taxCents / 100;
    const total = (subtotalCents + taxCents) / 100;

    const orderId = uuidv4();
    const now = new Date().toISOString();

    const createOrder = db.transaction(() => {
      db.prepare(`
        INSERT INTO orders (id, client_id, status, subtotal, tax, total, address, created_at, updated_at)
        VALUES (?, ?, 'PLACED', ?, ?, ?, ?, ?, ?)
      `).run(orderId, clientId, subtotal, tax, total, JSON.stringify(address), now, now);

      const insertOrderItem = db.prepare(`
        INSERT INTO order_items (id, order_id, jewelry_item_id, name_snapshot, price_snapshot, qty, line_total)
        VALUES (@id, @order_id, @jewelry_item_id, @name_snapshot, @price_snapshot, @qty, @line_total)
      `);

      for (const item of resolvedItems) {
        insertOrderItem.run({ ...item, order_id: orderId });
      }

      // Clear the client's bag
      db.prepare('DELETE FROM bag_items WHERE client_id = ?').run(clientId);
    });

    createOrder();

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    const orderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);

    res.status(201).json({ success: true, data: { ...order, items: orderItems } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/orders/:orderId/status
router.patch('/:orderId/status', (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;

  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      error: `status must be one of: ${VALID_STATUSES.join(', ')}`,
    });
  }

  try {
    const order = db.prepare('SELECT id FROM orders WHERE id = ?').get(orderId);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    const updatedAt = new Date().toISOString();
    db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(status, updatedAt, orderId);

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
