import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { getFeaturedProducts } from '../data/products';
import './Home.css';

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Sarah M.',
    text: 'The diamond studs I purchased are absolutely stunning. Superior quality and the packaging was gorgeous. Will definitely be shopping here again!',
    rating: 5,
  },
  {
    id: 2,
    name: 'Emily R.',
    text: 'Ordered the pearl necklace for my mother\'s birthday and she was speechless. The craftsmanship is outstanding.',
    rating: 5,
  },
  {
    id: 3,
    name: 'Jessica L.',
    text: 'The ruby ring exceeded my expectations. The color is vibrant and the setting is impeccable. I receive compliments every day.',
    rating: 5,
  },
];

const FEATURES = [
  { icon: '💎', title: 'Certified Gemstones', desc: 'Every stone is ethically sourced and independently certified.' },
  { icon: '🔨', title: 'Master Craftsmanship', desc: 'Handcrafted by skilled artisans with decades of experience.' },
  { icon: '📦', title: 'Free Shipping', desc: 'Complimentary shipping and luxurious gift packaging on all orders.' },
  { icon: '↩️', title: '30-Day Returns', desc: 'Not satisfied? Return within 30 days for a full refund.' },
];

const Home = () => {
  const featured = getFeaturedProducts();

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">New Collection 2024</p>
          <h1 className="hero-title">
            Timeless Elegance,<br />
            <span className="hero-title-accent">Crafted for You</span>
          </h1>
          <p className="hero-subtitle">
            Discover our exquisite collection of fine jewelry — from diamond rings to pearl necklaces —
            each piece meticulously crafted to mark life&apos;s most precious moments.
          </p>
          <div className="hero-ctas">
            <Link to="/shop" className="btn-primary">Shop Collection</Link>
            <Link to="/shop?category=Rings" className="btn-secondary">Explore Rings</Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-gem-grid">
            {['💍', '📿', '⌚', '👂'].map((emoji, i) => (
              <div key={i} className={`hero-gem-card gem-${i + 1}`}>
                <span>{emoji}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section categories-section">
        <div className="section-inner">
          <h2 className="section-title">Shop by Category</h2>
          <div className="categories-grid">
            {[
              { name: 'Rings', emoji: '💍', color: '#f7e8c5', path: '/shop?category=Rings', count: '4 styles' },
              { name: 'Necklaces', emoji: '📿', color: '#f5f0e8', path: '/shop?category=Necklaces', count: '4 styles' },
              { name: 'Bracelets', emoji: '⌚', color: '#e8f5f0', path: '/shop?category=Bracelets', count: '4 styles' },
              { name: 'Earrings', emoji: '👂', color: '#f5e8f5', path: '/shop?category=Earrings', count: '4 styles' },
            ].map((cat) => (
              <Link key={cat.name} to={cat.path} className="category-card" style={{ background: cat.color }}>
                <span className="category-emoji">{cat.emoji}</span>
                <h3 className="category-name">{cat.name}</h3>
                <p className="category-count">{cat.count}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section featured-section">
        <div className="section-inner">
          <div className="section-header">
            <h2 className="section-title">Bestsellers</h2>
            <Link to="/shop" className="view-all-link">View All →</Link>
          </div>
          <div className="products-grid">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="section-inner">
          <div className="features-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="feature-card">
                <span className="feature-icon">{f.icon}</span>
                <h4 className="feature-title">{f.title}</h4>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section testimonials-section">
        <div className="section-inner">
          <h2 className="section-title">What Our Customers Say</h2>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <div key={t.id} className="testimonial-card">
                <p className="testimonial-stars">{'★'.repeat(t.rating)}</p>
                <p className="testimonial-text">&ldquo;{t.text}&rdquo;</p>
                <p className="testimonial-name">— {t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section">
        <div className="cta-inner">
          <h2 className="cta-title">Find Your Perfect Piece</h2>
          <p className="cta-subtitle">Browse our full collection of fine jewelry, crafted with the finest materials.</p>
          <Link to="/shop" className="btn-primary btn-large">Shop Now</Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
