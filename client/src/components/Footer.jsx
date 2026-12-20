
import { Link } from "react-router-dom";
import {
  FiInstagram,
  FiFacebook,
  FiTwitter,
  FiYoutube,
  FiArrowUpRight,
} from "react-icons/fi";

const Footer = () => {
  return (
    <footer className="footer-section">
      <div className="footer-container">

        {/* Brand */}
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              MenUniverse<span>.</span>
            </Link>

            <p>
              Redefining modern menswear.
              Discover timeless essentials, contemporary
              styles and everyday confidence.
            </p>

            <div className="footer-socials">
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
                <FiInstagram />
              </a>
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">
                <FiFacebook />
              </a>
              <a href="https://www.twitter.com/" target="_blank" rel="noreferrer" aria-label="Twitter">
                <FiTwitter />
              </a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube">
                <FiYoutube />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div className="footer-column">
            <h4>SHOP</h4>
            <Link to="/shop">All Products</Link>
            <Link to="/new-arrivals">New Arrivals</Link>
            <Link to="/shop?category=shirts">Shirts</Link>
            <Link to="/shop?category=t-shirts">T-Shirts</Link>
            <Link to="/shop?category=jackets">Jackets</Link>
          </div>

          {/* Help */}
          <div className="footer-column">
            <h4>HELP & SUPPORT</h4>
            <Link to="/contact">Contact Us</Link>
            <Link to="/shipping">Shipping Information</Link>
            <Link to="/returns">Returns & Exchanges</Link>
            <Link to="/faq">FAQs</Link>
            <Link to="/track-order">Track Your Order</Link>
          </div>

          {/* Company */}
          <div className="footer-column">
            <h4>ABOUT</h4>
            <Link to="/about">Our Story</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms & Conditions</Link>
          </div>
        </div>

        <div className="footer-middle">
          <div>
            <span className="footer-middle-title">
              STAY IN THE UNIVERSE.
            </span>
            <p>Get the latest drops and style updates.</p>
          </div>

          <Link to="/#newsletter" className="footer-newsletter-link">
            JOIN OUR COMMUNITY <FiArrowUpRight />
          </Link>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} MenUniverse.
            All rights reserved.
          </p>

          <div className="footer-payment">
            <span>WE ACCEPT</span>
            <strong>VISA</strong>
            <strong>UPI</strong>
            <strong>RuPay</strong>
            <strong>COD</strong>
          </div>

          <a href="#top" className="footer-back-top">
            BACK TO TOP ↑
          </a>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
