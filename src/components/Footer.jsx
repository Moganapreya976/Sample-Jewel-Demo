import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <span>💎</span>
            <span className="footer-logo-text">LuxeJewels</span>
          </div>
          <p className="footer-tagline">
            Exquisite jewelry crafted with passion and precision. Celebrate life&apos;s precious moments.
          </p>
        </div>

        <div className="footer-links">
          <div className="footer-col">
            <h4>Shop</h4>
            <Link to="/shop?category=Rings">Rings</Link>
            <Link to="/shop?category=Necklaces">Necklaces</Link>
            <Link to="/shop?category=Bracelets">Bracelets</Link>
            <Link to="/shop?category=Earrings">Earrings</Link>
          </div>
          <div className="footer-col">
            <h4>Help</h4>
            <span>Shipping Info</span>
            <span>Returns</span>
            <span>Size Guide</span>
            <span>Care Guide</span>
          </div>
          <div className="footer-col">
            <h4>About</h4>
            <span>Our Story</span>
            <span>Craftsmanship</span>
            <span>Sustainability</span>
            <span>Contact Us</span>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2024 LuxeJewels. All rights reserved. | This is a mock demonstration platform.</p>
      </div>
    </footer>
  );
};

export default Footer;
