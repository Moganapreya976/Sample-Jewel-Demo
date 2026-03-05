import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Header.css';

const Header = () => {
  const { totalItems } = useCart();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          <span className="logo-icon">💎</span>
          <span className="logo-text">LuxeJewels</span>
        </Link>

        <nav className="nav">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
            Home
          </Link>
          <Link to="/shop" className={`nav-link ${isActive('/shop') ? 'active' : ''}`}>
            Shop
          </Link>
          <Link to="/shop?category=Rings" className="nav-link">
            Rings
          </Link>
          <Link to="/shop?category=Necklaces" className="nav-link">
            Necklaces
          </Link>
          <Link to="/shop?category=Bracelets" className="nav-link">
            Bracelets
          </Link>
          <Link to="/shop?category=Earrings" className="nav-link">
            Earrings
          </Link>
        </nav>

        <Link to="/cart" className="cart-btn">
          <span className="cart-icon">🛒</span>
          <span className="cart-label">Cart</span>
          {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
        </Link>
      </div>
    </header>
  );
};

export default Header;
