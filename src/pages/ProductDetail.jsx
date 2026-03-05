import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProductById, products } from '../data/products';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import './ProductDetail.css';

const StarRating = ({ rating }) => (
  <span className="pd-stars">
    {Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={`pd-star ${i < Math.round(rating) ? 'filled' : ''}`}>★</span>
    ))}
    <span className="pd-rating-val">{rating.toFixed(1)}</span>
  </span>
);

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = getProductById(id);
  const { addItem, items } = useCart();
  const [selectedSize, setSelectedSize] = useState(null);
  const [added, setAdded] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  if (!product) {
    return (
      <div className="pd-not-found">
        <h2>Product not found</h2>
        <Link to="/shop">← Back to Shop</Link>
      </div>
    );
  }

  const inCart = items.some((i) => i.id === product.id && i.size === selectedSize);

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    addItem(product, selectedSize);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <div className="product-detail">
      {/* Breadcrumb */}
      <nav className="pd-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span className="pd-sep">›</span>
        <Link to="/shop">Shop</Link>
        <span className="pd-sep">›</span>
        <Link to={`/shop?category=${product.category}`}>{product.category}</Link>
        <span className="pd-sep">›</span>
        <span>{product.name}</span>
      </nav>

      <div className="pd-main">
        {/* Product Image */}
        <div
          className="pd-image"
          style={{ background: `linear-gradient(135deg, ${product.color}88, ${product.color}44)` }}
        >
          <span className="pd-emoji" role="img" aria-label={product.name}>
            {product.emoji}
          </span>
          {product.badge && (
            <span className={`pd-badge badge-${product.badge.toLowerCase()}`}>{product.badge}</span>
          )}
        </div>

        {/* Product Info */}
        <div className="pd-info">
          <p className="pd-category">{product.category}</p>
          <h1 className="pd-name">{product.name}</h1>

          <div className="pd-rating-row">
            <StarRating rating={product.rating} />
            <span className="pd-review-count">{product.reviews} reviews</span>
          </div>

          <div className="pd-pricing">
            <span className="pd-price">
              ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
            {product.originalPrice && (
              <>
                <span className="pd-original">
                  ${product.originalPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="pd-discount">Save {discount}%</span>
              </>
            )}
          </div>

          <p className="pd-description">{product.description}</p>

          <div className="pd-specs">
            <div className="pd-spec">
              <span className="pd-spec-label">Material</span>
              <span className="pd-spec-value">{product.material}</span>
            </div>
            <div className="pd-spec">
              <span className="pd-spec-label">Gemstone</span>
              <span className="pd-spec-value">{product.gemstone}</span>
            </div>
          </div>

          {/* Size Selector */}
          <div className="pd-size-section">
            <p className="pd-size-label">
              {product.category === 'Necklaces' ? 'Length' : 'Size'}
              {sizeError && <span className="pd-size-error"> — Please select a size</span>}
            </p>
            <div className="pd-sizes">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  className={`pd-size-btn ${selectedSize === size ? 'selected' : ''}`}
                  onClick={() => { setSelectedSize(size); setSizeError(false); }}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pd-actions">
            <button
              className={`pd-add-btn ${added ? 'added' : ''}`}
              onClick={handleAddToCart}
            >
              {added ? '✓ Added to Cart!' : inCart ? 'Add Another' : 'Add to Cart'}
            </button>
            <button className="pd-wishlist-btn" aria-label="Add to wishlist">♡</button>
          </div>

          {added && (
            <div className="pd-cart-prompt">
              <span>Great choice! </span>
              <button className="pd-view-cart" onClick={() => navigate('/cart')}>
                View Cart →
              </button>
            </div>
          )}

          {/* Shipping Info */}
          <div className="pd-shipping">
            <div className="pd-ship-item">📦 Free shipping on all orders</div>
            <div className="pd-ship-item">↩️ 30-day returns</div>
            <div className="pd-ship-item">💎 Certificate of authenticity included</div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pd-related">
          <div className="pd-related-inner">
            <h2 className="pd-related-title">You May Also Like</h2>
            <div className="pd-related-grid">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
