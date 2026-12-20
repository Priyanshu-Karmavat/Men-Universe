
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import {
  FiSearch,
  FiHeart,
  FiShoppingBag,
  FiMenu,
  FiX,
  FiUser,
} from "react-icons/fi";

import "../styles/navbar.css";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";


const navLinks = [
  { name: "Home", path: "/" },
  { name: "Shop", path: "/shop" },
  { name: "New Arrivals", path: "/new-arrivals" },
  { name: "Collections", path: "/collections" },
  { name: "About", path: "/about" },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { cartCount } = useCart();
  const { user, logout } = useAuth();

  return (
    <>
      {/* Announcement Bar */}
      <div className="announcement-bar">
        FREE SHIPPING ON ORDERS ABOVE ₹1999
      </div>

      {/* Main Navbar */}
      <motion.header
        className="navbar"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <div className="navbar-container">

          {/* Mobile Menu Button */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>

          {/* Logo */}
          <Link to="/" className="navbar-logo">
            MenUniverse<span>.</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="desktop-nav">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active-link" : ""}`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          {/* Navbar Actions */}
          <div className="navbar-actions">

            <button
              className="nav-icon"
              aria-label="Search"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <FiSearch />
            </button>

            <Link
              to="/wishlist"
              className="nav-icon desktop-icon"
              aria-label="Wishlist"
            >
              <FiHeart />
            </Link>

            <Link
              to={user ? "/account" : "/login"}
              className="nav-icon desktop-icon"
              aria-label="My account"
            >
              <FiUser />
            </Link>

            <Link to="/cart" className="navbar-cart-link">
              <FiShoppingBag />
              {cartCount > 0 && (
                <span className="navbar-cart-count">{cartCount}</span>
              )}
            </Link>

          </div>
        </div>

        {/* Search Panel */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              className="search-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <input
                type="text"
                placeholder="Search your style..."
                autoFocus
              />
              <button
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <FiX />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              className="mobile-nav"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.25 }}
            >
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.07 }}
                >
                  <NavLink
                    to={link.path}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `mobile-nav-link ${isActive ? "active-link" : ""}`
                    }
                  >
                    {link.name}
                  </NavLink>
                </motion.div>
              ))}

              <div className="mobile-extra-links">
                <Link to="/wishlist" onClick={() => setMenuOpen(false)}>
                  <FiHeart /> Wishlist
                </Link>
                {user ? (
                  <button
                    type="button"
                    onClick={logout}
                    aria-label="Logout"
                    title={`Logout ${user.name}`}
                  >
                    <FiUser />
                  </button>
                ) : (
                  <Link to="/login" aria-label="My account">
                    <FiUser />
                  </Link>
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
};

export default Navbar;
