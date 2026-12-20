
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiLock, FiArrowLeft, FiShoppingBag } from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";

import "../styles/checkout.css";

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems: cart, cartTotal, clearCart } = useCart();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const shippingPrice = cartTotal >= 2000 ? 0 : 99;
  const totalPrice = cartTotal + shippingPrice;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (!cart.length) {
      setError("Your shopping bag is empty.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone.trim())) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(formData.postalCode.trim())) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    try {
      setLoading(true);

      const orderData = {
        items: cart.map((item) => ({
          product: item.id,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        })),
        shippingAddress: {
          ...formData,
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          postalCode: formData.postalCode.trim(),
          country: formData.country.trim(),
        },
        paymentMethod,
      };

      const response = await createOrder(orderData);

      clearCart();

      navigate(`/order-success/${response.order._id}`, {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!cart.length) {
    return (
      <>
        <Navbar />
        <main className="checkout-empty">
          <FiShoppingBag />
          <h2>Your bag is empty</h2>
          <p>Add some pieces before proceeding to checkout.</p>
          <Link to="/shop" className="checkout-shop-button">
            Explore Collection
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="checkout-page">
        <div className="checkout-container">
          <Link to="/cart" className="checkout-back">
            <FiArrowLeft /> Back to Bag
          </Link>

          <div className="checkout-heading">
            <span>MENUNIVERSE / CHECKOUT</span>
            <h1>Complete Your Order</h1>
            <p>Almost yours. Just a few details to go.</p>
          </div>

          <div className="checkout-layout">
            <form
              className="checkout-form"
              onSubmit={handlePlaceOrder}
            >
              <section className="checkout-section">
                <div className="checkout-section-heading">
                  <span>01</span>
                  <div>
                    <h2>Delivery Information</h2>
                    <p>Where should we deliver your order?</p>
                  </div>
                </div>

                <div className="checkout-input-grid">
                  <div className="checkout-field full-width">
                    <label>Full Name</label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                      minLength={2}
                      maxLength={60}
                    />
                  </div>

                  <div className="checkout-field">
                    <label>Mobile Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label>PIN Code</label>
                    <input
                      type="text"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleChange}
                      placeholder="6-digit PIN code"
                      maxLength={6}
                      required
                    />
                  </div>

                  <div className="checkout-field full-width">
                    <label>Street Address</label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="House number, street, area"
                      rows={3}
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="City"
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label>State</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="State"
                      required
                    />
                  </div>

                  <div className="checkout-field full-width">
                    <label>Country</label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </section>

              <section className="checkout-section">
                <div className="checkout-section-heading">
                  <span>02</span>
                  <div>
                    <h2>Payment Method</h2>
                    <p>Choose how you would like to pay.</p>
                  </div>
                </div>

                <label className="checkout-payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div>
                    <strong>Cash on Delivery</strong>
                    <p>Pay when your order arrives.</p>
                  </div>
                </label>

                <label className="checkout-payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Online"
                    checked={paymentMethod === "Online"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div>
                    <strong>Online Payment</strong>
                    <p>Online payment integration will be added later.</p>
                  </div>
                </label>
              </section>

              {error && (
                <div className="checkout-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="checkout-submit"
                disabled={loading}
              >
                {loading ? "PLACING ORDER..." : "PLACE ORDER"}
                <FiLock />
              </button>

              <p className="checkout-secure-note">
                Your order details are securely submitted.
              </p>
            </form>

            <aside className="checkout-summary">
              <h2>Order Summary</h2>

              <div className="checkout-summary-items">
                {cart.map((item) => (
                  <div
                    className="checkout-summary-item"
                    key={`${item.id}-${item.size}-${item.color}`}
                  >
                    <img
                      src={item.image || item.images?.[0]}
                      alt={item.name}
                    />

                    <div className="checkout-summary-item-info">
                      <h3>{item.name}</h3>
                      <p>
                        {item.size} / {item.color}
                      </p>
                      <span>Qty: {item.quantity}</span>
                    </div>

                    <strong>
                      ₹{(Number(item.price) * item.quantity).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="checkout-summary-line">
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString("en-IN")}</span>
              </div>

              <div className="checkout-summary-line">
                <span>Shipping</span>
                <span>
                  {shippingPrice === 0
                    ? "FREE"
                    : `₹${shippingPrice}`}
                </span>
              </div>

              <div className="checkout-summary-total">
                <span>Total</span>
                <strong>₹{totalPrice.toLocaleString("en-IN")}</strong>
              </div>

              <p className="checkout-free-shipping">
                {cartTotal >= 2000
                  ? "You've unlocked free shipping!"
                  : `Add ₹${(2000 - cartTotal).toLocaleString("en-IN")} more for free shipping.`}
              </p>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default Checkout;
