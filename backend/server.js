import express from 'express';
import cors from 'cors';

// Initialise the database (runs schema creation & seeding) before routes load
import './db.js';

import inventoryRouter from './routes/inventory.js';
import bagRouter from './routes/bag.js';
import ordersRouter from './routes/orders.js';
import recommendationsRouter from './routes/recommendations.js';

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/inventory', inventoryRouter);
app.use('/api/bag', bagRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/recommendations', recommendationsRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ── Global error handler ──────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: err.message || 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀  Jewel API listening on http://localhost:${PORT}`);
});

export default app;
