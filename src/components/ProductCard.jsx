import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

const StarRating = ({ rating }) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className="stars" aria-label={`${rating} stars`}>
      {Array.from({ length: 5 }, (_, i) => {
        if (i < full) return <span key={i} className="star filled">★</span>;
        if (i === full && half) return <span key={i} className="star half">★</span>;
        return <span key={i} className="star">★</span>;
      })}
    </span>
  );
};

const ProductCard = ({ product }) => {
  const { addItem } = useCart();
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    addItem(product, product.sizes[0]);
  };

  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-image" style={{ background: `linear-gradient(135deg, ${product.color}88, ${product.color}44)` }}>
        <span className="product-emoji" role="img" aria-label={product.name}>
          {product.emoji}
        </span>
        {product.badge && (
          <span className={`product-badge badge-${product.badge.toLowerCase()}`}>
            {product.badge}
          </span>
        )}
        {discount && (
          <span className="discount-tag">-{discount}%</span>
        )}
      </div>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-rating">
          <StarRating rating={product.rating} />
          <span className="review-count">({product.reviews})</span>
        </div>
        <div className="product-pricing">
          <span className="product-price">${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
          {product.originalPrice && (
            <span className="original-price">
              ${product.originalPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          )}
        </div>
        <button className="quick-add-btn" onClick={handleQuickAdd} aria-label={`Add ${product.name} to cart`}>
          Quick Add
        </button>
      </div>
    </Link>
  );
};

export default ProductCard;
