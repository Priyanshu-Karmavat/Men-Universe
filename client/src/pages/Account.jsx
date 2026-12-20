
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FiUser,
  FiMail,
  FiShoppingBag,
  FiHeart,
  FiLogOut,
  FiArrowRight,
  FiEdit2,
  FiSave,
  FiX,
  FiPackage
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import api from "../services/api";

import "../styles/account.css";

function Account() {
  const { user, logout, updateUser } = useAuth();
  const { cartCount, wishlist } = useCart();

  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleEdit = () => {
    setName(user?.name || "");
    setMessage("");
    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setName(user?.name || "");
    setIsEditing(false);
    setMessage("");
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await api.put("/users/profile", {
        name: name.trim(),
      });

      updateUser(response.data.user);

      setName(response.data.user.name);
      setIsEditing(false);

      setMessage(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="account-page">
        <div className="account-container">
          <div className="account-heading">
            <span>MENUNIVERSE / MY ACCOUNT</span>
            <h1>My Account</h1>
            <p>Welcome back, {user?.name}.</p>
          </div>

          <div className="account-grid">
            <aside className="account-sidebar">
              <div className="account-profile">
                <div className="account-avatar">
                  <FiUser />
                </div>

                <h3>{user?.name}</h3>
                <p>{user?.email}</p>
              </div>

              <nav className="account-navigation">
                <Link to="/account" className="active">
                  <FiUser /> Profile
                </Link>

                <Link to="/my-orders">
                  <FiPackage /> My Orders
                </Link>

                <Link to="/cart">
                  <FiShoppingBag /> My Bag
                  <span>{cartCount}</span>
                </Link>

                <Link to="/wishlist">
                  <FiHeart /> Wishlist
                  <span>{wishlist.length}</span>
                </Link>

                <button type="button" onClick={handleLogout}>
                  <FiLogOut /> Logout
                </button>
              </nav>
            </aside>

            <section className="account-content">
              <div className="account-content-heading">
                <div>
                  <span>PERSONAL INFORMATION</span>
                  <h2>Profile Details</h2>
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEdit}
                    className="account-edit-button"
                  >
                    <FiEdit2 /> EDIT PROFILE
                  </button>
                )}
              </div>

              {message && (
                <div className="account-success-message" role="status">
                  {message}
                </div>
              )}

              {error && (
                <div className="account-error-message" role="alert">
                  {error}
                </div>
              )}

              {isEditing ? (
                <form
                  className="account-edit-form"
                  onSubmit={handleSave}
                >
                  <label htmlFor="account-name">
                    Full Name
                  </label>

                  <input
                    id="account-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    minLength={2}
                    maxLength={60}
                    required
                  />

                  <label htmlFor="account-email">
                    Email Address
                  </label>

                  <input
                    id="account-email"
                    type="email"
                    value={user?.email || ""}
                    disabled
                  />

                  <div className="account-form-actions">
                    <button
                      type="submit"
                      disabled={loading}
                    >
                      <FiSave />
                      {loading ? "SAVING..." : "SAVE CHANGES"}
                    </button>

                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={loading}
                    >
                      <FiX /> CANCEL
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="account-info-card">
                    <div className="account-info-icon">
                      <FiUser />
                    </div>

                    <div>
                      <span>Full Name</span>
                      <h3>{user?.name}</h3>
                    </div>
                  </div>

                  <div className="account-info-card">
                    <div className="account-info-icon">
                      <FiMail />
                    </div>

                    <div>
                      <span>Email Address</span>
                      <h3>{user?.email}</h3>
                    </div>
                  </div>
                </>
              )}

              <div className="account-shortcuts">
                <Link to="/my-orders">
                  My Orders <FiArrowRight />
                </Link>

                <Link to="/shop">
                  Continue Shopping <FiArrowRight />
                </Link>

                <Link to="/cart">
                  View My Bag <FiArrowRight />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Account;
