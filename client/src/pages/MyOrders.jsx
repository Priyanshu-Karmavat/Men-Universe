
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiPackage, FiArrowRight, FiShoppingBag } from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getMyOrders, cancelOrder } from "../services/orderService";

import "../styles/my-orders.css";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);
      setError("");

      const response = await cancelOrder(orderId);

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? response.order
            : order
        )
      );

      alert(response.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to cancel your order. Please try again."
      );
    } finally {
      setCancellingId(null);
    }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyOrders();
        setOrders(response.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load your orders."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="my-orders-loading">
          <div className="my-orders-loader" />
          <p>Loading your orders...</p>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="my-orders-page">
        <div className="my-orders-container">

          <div className="my-orders-heading">
            <span>MENUNIVERSE / ACCOUNT</span>
            <h1>My Orders</h1>
            <p>All your purchases, together in one place.</p>
          </div>

          {error && (
            <div className="my-orders-error">
              {error}
            </div>
          )}

          {!error && orders.length === 0 && (
            <div className="my-orders-empty">
              <FiShoppingBag />
              <h2>No Orders Yet</h2>
              <p>
                Your next favourite outfit is waiting for you.
              </p>
              <Link to="/shop">
                EXPLORE COLLECTION <FiArrowRight />
              </Link>
            </div>
          )}

          {!error && orders.length > 0 && (
            <div className="my-orders-list">
              {orders.map((order) => (
                <article
                  className="my-order-card"
                  key={order._id}
                >
                  <div className="my-order-header">
                    <div>
                      <span>ORDER ID</span>
                      <strong>
                        #{order._id.slice(-8).toUpperCase()}
                      </strong>
                    </div>

                    <div className="my-order-date">
                      <span>ORDER DATE</span>
                      <strong>
                        {new Date(order.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </strong>
                    </div>

                    <span
                      className={`my-order-status ${order.orderStatus
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>

                  <div className="my-order-products">
                    {order.items.map((item, index) => (
                      <div
                        className="my-order-product"
                        key={`${item.product?._id || item.product}-${index}`}
                      >
                        <img
                          src={item.image || "/placeholder.png"}
                          alt={item.name}
                        />

                        <div className="my-order-product-info">
                          <h3>{item.name}</h3>
                          <p>
                            Size: {item.size} | Color: {item.color}
                          </p>
                          <p>Quantity: {item.quantity}</p>
                        </div>

                        <strong>
                          {formatPrice(item.price * item.quantity)}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="my-order-footer">
                    <div>
                      <span>Payment</span>
                      <strong>
                        {order.paymentMethod === "COD"
                          ? "Cash on Delivery"
                          : "Online Payment"}
                      </strong>
                    </div>

                    <div>
                      <span>Total</span>
                      <strong className="my-order-total">
                        {formatPrice(order.totalPrice)}
                      </strong>
                    </div>

                    <Link
                      to={`/order-success/${order._id}`}
                      className="my-order-details-link"
                    >
                      VIEW DETAILS <FiArrowRight />
                    </Link>

                    {["Placed", "Processing"].includes(order.orderStatus) && (
                      <button
                        type="button"
                        className="my-order-cancel-button"
                        onClick={() => handleCancelOrder(order._id)}
                        disabled={cancellingId === order._id}
                      >
                        {cancellingId === order._id
                          ? "CANCELLING..."
                          : "CANCEL ORDER"}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
};

export default MyOrders;
