import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiPackage, FiMapPin, FiUser, FiCreditCard } from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import {
  getAdminOrderById,
  updateOrderStatus,
} from "../services/adminOrderService";

import "../styles/admin-order-details.css";

const statusTransitions = {
  Placed: ["Placed", "Processing"],
  Processing: ["Processing", "Shipped"],
  Shipped: ["Shipped", "Delivered"],
  Delivered: ["Delivered"],
  Cancelled: ["Cancelled"],
};


function AdminOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();


  const [order, setOrder] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const availableStatuses =
    statusTransitions[order?.orderStatus] || [];

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);

        const response = await getAdminOrderById(id);

        setOrder(response.order);
        setSelectedStatus(response.order.orderStatus);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load order details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

const handleStatusUpdate = async () => {
  if (!selectedStatus || selectedStatus === order.orderStatus) return;

  try {
    setUpdating(true);
    setError("");
    setSuccess("");

    const response = await updateOrderStatus(id, selectedStatus);

    setOrder((prev) => ({
      ...prev,
      orderStatus: response.order.orderStatus,
    }));

    setSelectedStatus(response.order.orderStatus);
    setSuccess(
      `Order status successfully changed to ${response.order.orderStatus}.`
    );
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to update order status."
    );

    setSelectedStatus(order.orderStatus);
  } finally {
    setUpdating(false);
  }
};

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="admin-order-loading">Loading order details...</div>
        <Footer />
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Navbar />
        <div className="admin-order-error">
          <h2>Order not found</h2>
          <Link to="/admin/orders">Back to Orders</Link>
        </div>
        <Footer />
      </>
    );
  }

  const shipping = order.shippingAddress;

  return (
    <>
      <Navbar />

      <main className="admin-order-details-page">
        <div className="admin-order-details-container">
          <Link to="/admin/orders" className="admin-order-back">
            <FiArrowLeft /> Back to Orders
          </Link>

          <div className="admin-order-heading">
            <div>
              <span>ORDER MANAGEMENT</span>
              <h1>Order Details</h1>
              <p>Order ID: {order._id}</p>
            </div>

            <span
              className={`admin-order-status status-${order.orderStatus.toLowerCase()}`}
            >
              {order.orderStatus}
            </span>
          </div>

          {error && <div className="admin-order-alert error">{error}</div>}
          {success && (
            <div className="admin-order-alert success">{success}</div>
          )}

          <div className="admin-order-details-grid">
            <section className="admin-order-card admin-order-products">
              <h2>
                <FiPackage /> Ordered Products
              </h2>

              {order.items.map((item, index) => (
                <div className="admin-order-product" key={index}>
                  <img
                    src={
                      item.image ||
                      item.product?.images?.[0] ||
                      "https://placehold.co/100x120?text=Product"
                    }
                    alt={item.name}
                  />

                  <div className="admin-order-product-info">
                    <h3>{item.name}</h3>
                    <p>Size: {item.size}</p>
                    <p>Color: {item.color}</p>
                    <p>Quantity: {item.quantity}</p>
                  </div>

                  <strong>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}

              <div className="admin-order-price-summary">
                <div>
                  <span>Items Price</span>
                  <strong>₹{order.itemsPrice?.toLocaleString("en-IN")}</strong>
                </div>

                <div>
                  <span>Shipping</span>
                  <strong>₹{order.shippingPrice?.toLocaleString("en-IN")}</strong>
                </div>

                <div className="admin-order-grand-total">
                  <span>Total Amount</span>
                  <strong>₹{order.totalPrice?.toLocaleString("en-IN")}</strong>
                </div>
              </div>
            </section>

            <div className="admin-order-sidebar">
              <section className="admin-order-card">
                <h2>
                  <FiUser /> Customer Information
                </h2>

                <p>
                  <strong>Name:</strong> {order.user?.name || shipping?.fullName}
                </p>
                <p>
                  <strong>Email:</strong> {order.user?.email || "N/A"}
                </p>
                <p>
                  <strong>Phone:</strong> {shipping?.phone}
                </p>
              </section>

              <section className="admin-order-card">
                <h2>
                  <FiMapPin /> Shipping Address
                </h2>

                <p>{shipping?.fullName}</p>
                <p>{shipping?.address}</p>
                <p>
                  {shipping?.city}, {shipping?.state}
                </p>
                <p>{shipping?.postalCode}</p>
                <p>{shipping?.country}</p>
              </section>

              <section className="admin-order-card">
                <h2>
                  <FiCreditCard /> Payment Information
                </h2>

                <p>
                  <strong>Method:</strong> {order.paymentMethod}
                </p>
                <p>
                  <strong>Status:</strong> {order.paymentStatus}
                </p>
                <p>
                  <strong>Order Date:</strong>{" "}
                  {new Date(order.createdAt).toLocaleDateString("en-IN")}
                </p>
              </section>

              <section className="admin-order-card admin-order-update">
                <h2>Update Order Status</h2>

                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  disabled={updating}
                >
                  {availableStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleStatusUpdate}
                  disabled={
                    updating ||
                    selectedStatus === order.orderStatus ||
                    order.orderStatus === "Cancelled"
                  }
                >
                  {updating ? "Updating..." : "Update Status"}
                </button>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default AdminOrderDetails;