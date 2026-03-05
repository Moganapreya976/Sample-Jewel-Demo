import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new Database(join(__dirname, 'jewel.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Schema ────────────────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS jewelry_items (
    id               TEXT PRIMARY KEY,
    name             TEXT NOT NULL,
    description      TEXT,
    category         TEXT NOT NULL,
    material         TEXT NOT NULL,
    stone_type       TEXT,
    price            REAL NOT NULL,
    image_url        TEXT,
    is_available     INTEGER NOT NULL DEFAULT 1,
    rating           REAL NOT NULL DEFAULT 0,
    popularity_score INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS bag_items (
    id              TEXT PRIMARY KEY,
    client_id       TEXT NOT NULL,
    jewelry_item_id TEXT NOT NULL REFERENCES jewelry_items(id) ON DELETE CASCADE,
    qty             INTEGER NOT NULL DEFAULT 1,
    added_at        TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id         TEXT PRIMARY KEY,
    client_id  TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'PLACED',
    subtotal   REAL NOT NULL,
    tax        REAL NOT NULL,
    total      REAL NOT NULL,
    address    TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id              TEXT PRIMARY KEY,
    order_id        TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    jewelry_item_id TEXT NOT NULL REFERENCES jewelry_items(id),
    name_snapshot   TEXT NOT NULL,
    price_snapshot  REAL NOT NULL,
    qty             INTEGER NOT NULL,
    line_total      REAL NOT NULL
  );
`);

// ── Seed Data ─────────────────────────────────────────────────────────────────

const seedItems = [
  // ── Engagement Rings (5) ──────────────────────────────────────────────────
  {
    id: uuidv4(),
    name: 'Solitaire Diamond Engagement Ring',
    description: 'A timeless round-cut solitaire diamond set in polished platinum. Perfect for the modern romantic.',
    category: 'Engagement Rings',
    material: 'Platinum',
    stone_type: 'Diamond',
    price: 4999.99,
    image_url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.9,
    popularity_score: 95,
  },
  {
    id: uuidv4(),
    name: 'Rose Gold Halo Engagement Ring',
    description: 'Stunning halo setting with a cushion-cut diamond surrounded by a pavé halo in warm rose gold.',
    category: 'Engagement Rings',
    material: 'Rose Gold',
    stone_type: 'Diamond',
    price: 3299.99,
    image_url: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.8,
    popularity_score: 88,
  },
  {
    id: uuidv4(),
    name: 'Yellow Gold Vintage Filigree Ring',
    description: 'Intricate filigree work frames a brilliant emerald-cut lab-grown diamond in classic yellow gold.',
    category: 'Engagement Rings',
    material: 'Yellow Gold',
    stone_type: 'Lab-Grown Diamond',
    price: 1899.99,
    image_url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.6,
    popularity_score: 72,
  },
  {
    id: uuidv4(),
    name: 'White Gold Three-Stone Ring',
    description: 'Past, present, and future symbolised in a trio of round brilliant diamonds set in 18k white gold.',
    category: 'Engagement Rings',
    material: 'White Gold',
    stone_type: 'Diamond',
    price: 7899.99,
    image_url: 'https://images.unsplash.com/photo-1601121141499-d262a6bebc58?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.9,
    popularity_score: 91,
  },
  {
    id: uuidv4(),
    name: 'Rose Gold Sapphire Engagement Ring',
    description: 'A vivid blue sapphire centre stone flanked by diamond side stones in 14k rose gold.',
    category: 'Engagement Rings',
    material: 'Rose Gold',
    stone_type: 'Sapphire',
    price: 2599.99,
    image_url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.7,
    popularity_score: 80,
  },

  // ── Necklaces (4) ─────────────────────────────────────────────────────────
  {
    id: uuidv4(),
    name: 'Diamond Tennis Necklace',
    description: 'Forty round brilliant diamonds set in a continuous line of 18k white gold for effortless elegance.',
    category: 'Necklaces',
    material: 'White Gold',
    stone_type: 'Diamond',
    price: 5499.99,
    image_url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.8,
    popularity_score: 85,
  },
  {
    id: uuidv4(),
    name: 'Emerald Drop Necklace',
    description: 'A pear-shaped emerald suspended from a delicate yellow gold chain, embodying lush natural beauty.',
    category: 'Necklaces',
    material: 'Yellow Gold',
    stone_type: 'Emerald',
    price: 1299.99,
    image_url: 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.5,
    popularity_score: 65,
  },
  {
    id: uuidv4(),
    name: 'Rose Gold Pearl Strand Necklace',
    description: 'Freshwater pearls knotted on silk and finished with a 14k rose gold lobster-claw clasp.',
    category: 'Necklaces',
    material: 'Rose Gold',
    stone_type: null,
    price: 849.99,
    image_url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.4,
    popularity_score: 60,
  },
  {
    id: uuidv4(),
    name: 'Platinum Ruby Collar Necklace',
    description: 'Bold oval rubies alternate with pavé diamond rondelles set in polished platinum.',
    category: 'Necklaces',
    material: 'Platinum',
    stone_type: 'Ruby',
    price: 8999.99,
    image_url: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=800&auto=format&fit=crop',
    is_available: 0,
    rating: 4.9,
    popularity_score: 78,
  },

  // ── Pendants (3) ──────────────────────────────────────────────────────────
  {
    id: uuidv4(),
    name: 'Lab-Grown Diamond Solitaire Pendant',
    description: 'A brilliant 1ct lab-grown diamond in a four-prong bezel pendant on an 18-inch white gold chain.',
    category: 'Pendants',
    material: 'White Gold',
    stone_type: 'Lab-Grown Diamond',
    price: 999.99,
    image_url: 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.6,
    popularity_score: 74,
  },
  {
    id: uuidv4(),
    name: 'Yellow Gold Sapphire Teardrop Pendant',
    description: 'Oval blue sapphire encased in a milgrain-edged yellow gold teardrop, chain included.',
    category: 'Pendants',
    material: 'Yellow Gold',
    stone_type: 'Sapphire',
    price: 749.99,
    image_url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.3,
    popularity_score: 55,
  },
  {
    id: uuidv4(),
    name: 'Rose Gold Heart Pendant',
    description: 'Dainty heart-shaped pendant with a single round ruby at its centre, on a 16-inch rose gold chain.',
    category: 'Pendants',
    material: 'Rose Gold',
    stone_type: 'Ruby',
    price: 549.99,
    image_url: 'https://images.unsplash.com/photo-1611107683227-e9060eccd846?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.4,
    popularity_score: 62,
  },

  // ── Earrings (4) ──────────────────────────────────────────────────────────
  {
    id: uuidv4(),
    name: 'Diamond Stud Earrings',
    description: 'Classic 0.5ct each round brilliant diamond studs in 4-prong platinum settings with secure screw backs.',
    category: 'Earrings',
    material: 'Platinum',
    stone_type: 'Diamond',
    price: 2199.99,
    image_url: 'https://images.unsplash.com/photo-1589128777073-263566ae5e4d?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.8,
    popularity_score: 90,
  },
  {
    id: uuidv4(),
    name: 'Emerald Chandelier Earrings',
    description: 'Cascading tiers of emeralds and white diamonds in yellow gold for a truly statement look.',
    category: 'Earrings',
    material: 'Yellow Gold',
    stone_type: 'Emerald',
    price: 1799.99,
    image_url: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.6,
    popularity_score: 68,
  },
  {
    id: uuidv4(),
    name: 'Rose Gold Sapphire Hoop Earrings',
    description: 'Pavé-set blue sapphires trace the inner edge of these polished 14k rose gold hoops.',
    category: 'Earrings',
    material: 'Rose Gold',
    stone_type: 'Sapphire',
    price: 899.99,
    image_url: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.5,
    popularity_score: 70,
  },
  {
    id: uuidv4(),
    name: 'White Gold Lab-Grown Diamond Drop Earrings',
    description: 'Pear-shaped lab-grown diamonds dangle from delicate white gold links for modern glamour.',
    category: 'Earrings',
    material: 'White Gold',
    stone_type: 'Lab-Grown Diamond',
    price: 1299.99,
    image_url: 'https://images.unsplash.com/photo-1633810542706-9e0be8afb84b?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.7,
    popularity_score: 77,
  },

  // ── Bracelets (4) ─────────────────────────────────────────────────────────
  {
    id: uuidv4(),
    name: 'Diamond Tennis Bracelet',
    description: '4ct total weight channel-set round diamonds in a flexible 18k white gold bracelet.',
    category: 'Bracelets',
    material: 'White Gold',
    stone_type: 'Diamond',
    price: 6499.99,
    image_url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.9,
    popularity_score: 93,
  },
  {
    id: uuidv4(),
    name: 'Yellow Gold Charm Bracelet',
    description: 'Classic 14k yellow gold curb-chain bracelet with five removable jewelled charms included.',
    category: 'Bracelets',
    material: 'Yellow Gold',
    stone_type: null,
    price: 799.99,
    image_url: 'https://images.unsplash.com/photo-1573408301185-9519f94a1f73?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.3,
    popularity_score: 58,
  },
  {
    id: uuidv4(),
    name: 'Rose Gold Ruby Bangle',
    description: 'Hinged rose gold bangle with a row of bezel-set rubies running along the top arc.',
    category: 'Bracelets',
    material: 'Rose Gold',
    stone_type: 'Ruby',
    price: 1599.99,
    image_url: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.5,
    popularity_score: 66,
  },
  {
    id: uuidv4(),
    name: 'Platinum Sapphire Link Bracelet',
    description: 'Alternating oval sapphires and brilliant diamond rounds linked in polished platinum.',
    category: 'Bracelets',
    material: 'Platinum',
    stone_type: 'Sapphire',
    price: 4299.99,
    image_url: 'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?w=800&auto=format&fit=crop',
    is_available: 1,
    rating: 4.7,
    popularity_score: 82,
  },
];

const insertItem = db.prepare(`
  INSERT INTO jewelry_items
    (id, name, description, category, material, stone_type, price, image_url, is_available, rating, popularity_score)
  VALUES
    (@id, @name, @description, @category, @material, @stone_type, @price, @image_url, @is_available, @rating, @popularity_score)
`);

const seedDatabase = db.transaction(() => {
  for (const item of seedItems) {
    insertItem.run(item);
  }
});

// Only seed if the table is empty
const count = db.prepare('SELECT COUNT(*) AS cnt FROM jewelry_items').get();
if (count.cnt === 0) {
  seedDatabase();
  console.log(`✅  Seeded ${seedItems.length} jewelry items.`);
}

export default db;
