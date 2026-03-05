import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Cart.css';

const Cart = () => {
  const { items, removeItem, updateQuantity, clearCart, totalItems, totalPrice } = useCart();

  const shipping = 0;
  const tax = totalPrice * 0.08;
  const orderTotal = totalPrice + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <span className="cart-empty-icon">🛒</span>
        <h2>Your cart is empty</h2>
        <p>Discover our beautiful jewelry collection and add something special.</p>
        <Link to="/shop" className="cart-shop-btn">Shop Now</Link>
      </div>
    );
  }

  return (
    <div className="cart">
      <div className="cart-header-bar">
        <div className="cart-header-inner">
          <h1 className="cart-title">Shopping Cart</h1>
          <span className="cart-count">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
        </div>
      </div>

      <div className="cart-body">
        {/* Cart Items */}
        <div className="cart-items">
          <div className="cart-items-header">
            <button className="clear-cart-btn" onClick={clearCart}>Clear Cart</button>
          </div>

          {items.map((item) => {
            const itemTotal = item.price * item.quantity;
            return (
              <div key={`${item.id}-${item.size}`} className="cart-item">
                <div
                  className="cart-item-image"
                  style={{ background: `linear-gradient(135deg, ${item.color}88, ${item.color}44)` }}
                >
                  <span className="cart-item-emoji">{item.emoji}</span>
                </div>
                <div className="cart-item-details">
                  <p className="cart-item-category">{item.category}</p>
                  <Link to={`/product/${item.id}`} className="cart-item-name">
                    {item.name}
                  </Link>
                  <p className="cart-item-meta">
                    Size: <strong>{item.size}</strong> · Material: {item.material}
                  </p>
                  <p className="cart-item-unit-price">
                    ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })} each
                  </p>
                </div>
                <div className="cart-item-controls">
                  <div className="quantity-control">
                    <button
                      className="qty-btn"
                      onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      className="qty-btn"
                      onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <p className="cart-item-total">
                    ${itemTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                  <button
                    className="remove-btn"
                    onClick={() => removeItem(item.id, item.size)}
                    aria-label={`Remove ${item.name} from cart`}
                  >
                    🗑
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <aside className="cart-summary">
          <h2 className="summary-title">Order Summary</h2>

          <div className="summary-rows">
            <div className="summary-row">
              <span>Subtotal ({totalItems} items)</span>
              <span>${totalPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="free-shipping">FREE</span>
            </div>
            <div className="summary-row">
              <span>Estimated Tax (8%)</span>
              <span>${tax.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="summary-divider" />

          <div className="summary-total">
            <span>Order Total</span>
            <span>${orderTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
          </div>

          <button className="checkout-btn">
            Proceed to Checkout →
          </button>

          <Link to="/shop" className="continue-shopping">
            ← Continue Shopping
          </Link>

          <div className="summary-trust">
            <p>🔒 Secure checkout</p>
            <p>💎 Certificate of authenticity</p>
            <p>📦 Free gift packaging</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
