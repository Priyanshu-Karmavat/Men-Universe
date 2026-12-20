
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FiCheckCircle,
  FiPackage,
  FiMapPin,
  FiCreditCard,
  FiArrowRight,
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getOrderById } from "../services/orderService";

import "../styles/order-success.css";

const OrderSuccess = () => {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getOrderById(id);
        setOrder(response.order);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your order details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="order-success-loading">
          <div className="order-loader" />
          <p>Loading your order details...</p>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !order) {
    return (
      <>
        <Navbar />
        <main className="order-success-error">
          <h2>Order Details Unavailable</h2>
          <p>{error || "We couldn't find this order."}</p>
          <Link to="/account">Go to My Account</Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="order-success-page">
        <div className="order-success-container">

          <div className="order-success-hero">
            <div className="order-success-icon">
              <FiCheckCircle />
            </div>

            <span>MENUNIVERSE / ORDER CONFIRMATION</span>

            <h1>Thank You for Your Order!</h1>

            <p>
              Your order has been successfully placed.
              We're getting your pieces ready.
            </p>

            <div className="order-success-number">
              ORDER ID: {order._id}
            </div>
          </div>

          <div className="order-success-content">

            <section className="order-success-card">
              <div className="order-success-card-heading">
                <FiPackage />
                <h2>Order Details</h2>
              </div>

              <div className="order-success-status">
                <span>Order Status</span>
                <strong>{order.orderStatus}</strong>
              </div>

              <div className="order-success-status">
                <span>Payment Method</span>
                <strong>
                  {order.paymentMethod === "COD"
                    ? "Cash on Delivery"
                    : "Online Payment"}
                </strong>
              </div>

              <div className="order-success-status">
                <span>Payment Status</span>
                <strong>{order.paymentStatus}</strong>
              </div>

              <div className="order-success-status">
                <span>Order Date</span>
                <strong>
                  {new Date(order.createdAt).toLocaleDateString(
                    "en-IN",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }
                  )}
                </strong>
              </div>
            </section>

            <section className="order-success-card">
              <div className="order-success-card-heading">
                <FiMapPin />
                <h2>Delivery Address</h2>
              </div>

              <div className="order-success-address">
                <strong>{order.shippingAddress.fullName}</strong>
                <p>{order.shippingAddress.address}</p>
                <p>
                  {order.shippingAddress.city},{" "}
                  {order.shippingAddress.state} -{" "}
                  {order.shippingAddress.postalCode}
                </p>
                <p>{order.shippingAddress.country}</p>
                <p>Phone: {order.shippingAddress.phone}</p>
              </div>
            </section>

            <section className="order-success-card order-success-products">
              <div className="order-success-card-heading">
                <FiPackage />
                <h2>Items Purchased</h2>
              </div>

              {order.items.map((item, index) => (
                <div
                  className="order-success-product"
                  key={`${item.product?._id || item.product}-${index}`}
                >
                  <img
                    src={item.image || "/placeholder.png"}
                    alt={item.name}
                  />

                  <div className="order-success-product-info">
                    <h3>{item.name}</h3>
                    <p>Size: {item.size}</p>
                    <p>Color: {item.color}</p>
                    <p>Quantity: {item.quantity}</p>
                  </div>

                  <strong>
                    ₹{(
                      item.price * item.quantity
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}

              <div className="order-success-total-line">
                <span>Subtotal</span>
                <span>
                  ₹{order.itemsPrice.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="order-success-total-line">
                <span>Shipping</span>
                <span>
                  {order.shippingPrice === 0
                    ? "FREE"
                    : `₹${order.shippingPrice.toLocaleString("en-IN")}`}
                </span>
              </div>

              <div className="order-success-grand-total">
                <span>Total Paid / Due</span>
                <strong>
                  ₹{order.totalPrice.toLocaleString("en-IN")}
                </strong>
              </div>
            </section>

          </div>

          <div className="order-success-actions">
            <Link
              to="/account"
              className="order-success-primary-button"
            >
              VIEW MY ACCOUNT <FiArrowRight />
            </Link>

            <Link
              to="/shop"
              className="order-success-secondary-button"
            >
              CONTINUE SHOPPING
            </Link>
          </div>

          <div className="order-success-note">
            <FiCreditCard />
            <p>
              {order.paymentMethod === "COD"
                ? "Please keep the payment amount ready when your order is delivered."
                : "Online payment processing is not yet enabled. No online payment has been collected."}
            </p>
          </div>

        </div>
      </main>

      <Footer />
    </>
  );
};

export default OrderSuccess;
