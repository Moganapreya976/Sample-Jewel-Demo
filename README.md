# Lumière Jewels — Online Jewelry Platform

A full-stack mock online jewelry platform where customers can browse curated collections, manage a shopping bag, place orders, and receive AI-style personalized recommendations.

## Features

### Customer Journey
- **Browse & Discover** — Jewelry listing with category filters (Rings, Necklaces, Pendants, Earrings, Bracelets), material filter, price range, and search
- **Shopping Bag** — Add/remove/update quantities; real-time subtotal, 8% tax, and total
- **Checkout** — Shipping address form with validation; order placed in one click
- **Order Confirmation** — Animated success screen with order ID, date, line items, and totals
- **Purchase History** — All past orders with status badge and step-progress indicator
- **Curated Recommendations** — Rules-based engine surfaces top picks based on your category preference, budget, order history, rating, and popularity

## Architecture

```
Sample-Jewel-Demo/
├── backend/        Node.js + Express REST API (ESM), SQLite via better-sqlite3
│   ├── server.js   Entry point — CORS, rate limiting, routes, error handler
│   ├── db.js       Schema creation + auto-seed (20 jewelry items across 5 categories)
│   └── routes/
│       ├── inventory.js      GET /api/inventory (6 filters)
│       ├── bag.js            GET · POST · PUT · DELETE /api/bag/items
│       ├── orders.js         POST · GET /api/orders, PATCH /api/orders/:id/status
│       └── recommendations.js POST /api/recommendations (rules-based scoring)
└── frontend/       React 18 + Vite SPA
    └── src/
        ├── pages/            HomePage, BagPage, CheckoutPage,
        │                     OrderConfirmationPage, OrdersPage
        ├── components/       Navbar, JewelryCard, RecommendationPanel, BagBadge
        ├── context/          BagContext (global bag count)
        ├── api.js            Typed fetch helpers (auto-unwraps { success, data } envelope)
        └── utils.js          getClientId, formatPrice, formatDate, getStarRating
```

## REST API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/inventory` | List items; filters: `category`, `material`, `minPrice`, `maxPrice`, `available`, `search` |
| GET | `/api/bag?clientId=` | Fetch bag items (joined with jewelry details) |
| POST | `/api/bag/items` | Add item to bag |
| PUT | `/api/bag/items/:id` | Update quantity |
| DELETE | `/api/bag/items/:id` | Remove item |
| POST | `/api/orders` | Place order (clears bag, calculates tax) |
| GET | `/api/orders?clientId=` | Order history with line items |
| PATCH | `/api/orders/:id/status` | Update order status |
| POST | `/api/recommendations` | Personalized recommendations |

## Database Schema

| Table | Key Columns |
|-------|------------|
| `jewelry_items` | id, name, description, category, material, stone_type, price, image_url, is_available, rating, popularity_score |
| `bag_items` | id, client_id, jewelry_item_id, qty, added_at |
| `orders` | id, client_id, status (PLACED → AUTHENTICATING → IN_WORKSHOP → SHIPPED → DELIVERED), subtotal, tax, total, address, timestamps |
| `order_items` | id, order_id, jewelry_item_id, name_snapshot, price_snapshot, qty, line_total |

## Getting Started

### Backend
```bash
cd backend
npm install
npm start          # runs on http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # runs on http://localhost:5173 (proxies /api → :3001)
```

Open `http://localhost:5173` in your browser.
