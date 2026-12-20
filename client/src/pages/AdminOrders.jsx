
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FiShoppingBag,
  FiSearch,
  FiEye,
  FiRefreshCw,
  FiArrowLeft,
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { getAllOrders } from "../services/adminOrderService";

import "../styles/admin-orders.css";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 10;

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllOrders();

      setOrders(response.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = orders
    .filter((order) => {
      const searchTerm = search.toLowerCase().trim();

      const orderId = order._id?.toLowerCase() || "";
      const customerName = order.user?.name?.toLowerCase() || "";
      const customerEmail = order.user?.email?.toLowerCase() || "";

      const matchesSearch =
        orderId.includes(searchTerm) ||
        customerName.includes(searchTerm) ||
        customerEmail.includes(searchTerm);

      const matchesStatus =
        statusFilter === "All" || order.orderStatus === statusFilter;

      const orderDate = new Date(order.createdAt);

      const matchesStartDate =
        !startDate || orderDate >= new Date(`${startDate}T00:00:00`);

      const matchesEndDate =
        !endDate || orderDate <= new Date(`${endDate}T23:59:59.999`);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesStartDate &&
        matchesEndDate
      );
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

  const startIndex = (currentPage - 1) * ordersPerPage;

  const currentOrders = filteredOrders.slice(
    startIndex,
    startIndex + ordersPerPage
  );

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setSortOrder("newest");
    setStartDate("");
    setEndDate("");
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, startDate, endDate]);

  return (
    <>
      <Navbar />

      <main className="admin-orders-page">
        <div className="admin-orders-container">

          <Link to="/admin" className="admin-orders-back">
            <FiArrowLeft />
            Back to Dashboard
          </Link>

          <div className="admin-orders-header">
            <div>
              <span>MENUNIVERSE ADMIN</span>
              <h1>Orders Management</h1>
              <p>Manage and track your customer orders.</p>
            </div>

            <button
              className="admin-orders-refresh"
              onClick={fetchOrders}
              disabled={loading}
            >
              <FiRefreshCw />
              Refresh
            </button>
          </div>

          <div className="admin-orders-stats">
            <div>
              <span>Total Orders</span>
              <h2>{orders.length}</h2>
            </div>

            <div>
              <span>Processing</span>
              <h2>
                {orders.filter(
                  (order) => order.orderStatus === "Processing"
                ).length}
              </h2>
            </div>

            <div>
              <span>Shipped</span>
              <h2>
                {orders.filter(
                  (order) => order.orderStatus === "Shipped"
                ).length}
              </h2>
            </div>

            <div>
              <span>Delivered</span>
              <h2>
                {orders.filter(
                  (order) => order.orderStatus === "Delivered"
                ).length}
              </h2>
            </div>
          </div>

          <div className="admin-orders-toolbar">
            <div className="admin-orders-search">
              <FiSearch />

              <input
                type="text"
                placeholder="Search by order ID, customer name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Orders</option>
              <option value="Placed">Placed</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start date"
            />

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="End date"
            />

            <button
              type="button"
              onClick={clearFilters}
              className="admin-orders-clear-filters"
            >
              Clear Filters
            </button>
          </div>

          {error && (
            <div className="admin-orders-error">
              {error}
              <button onClick={fetchOrders}>Try Again</button>
            </div>
          )}

          {loading ? (
            <div className="admin-orders-loading">
              Loading orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="admin-orders-empty">
              <FiShoppingBag size={38} />
              <h3>No orders found</h3>
              <p>Orders will appear here when customers place them.</p>
            </div>
          ) : (
            <div className="admin-orders-table-wrapper">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {currentOrders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        #{order._id.slice(-8).toUpperCase()}
                      </td>

                      <td>
                        <strong>
                          {order.user?.name || "Deleted User"}
                        </strong>
                        <small>
                          {order.user?.email || "No email"}
                        </small>
                      </td>

                      <td>{formatDate(order.createdAt)}</td>

                      <td>{order.items?.length || 0}</td>

                      <td>
                        <strong>{formatPrice(order.totalPrice)}</strong>
                      </td>

                      <td>
                        <span className="admin-payment-method">
                          {order.paymentMethod}
                        </span>
                        <small>{order.paymentStatus}</small>
                      </td>

                      <td>
                        <span
                          className={`admin-order-status status-${order.orderStatus?.toLowerCase()}`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>


                      <td>
                        <Link
                          to={`/admin/orders/${order._id}`}
                          className="admin-order-view"
                          aria-label="View order"
                        >
                          <FiEye />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="admin-orders-pagination">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          )}

          <div className="admin-orders-footer">
            Showing{" "}
            {filteredOrders.length === 0 ? 0 : startIndex + 1}
            {" - "}
            {Math.min(startIndex + ordersPerPage, filteredOrders.length)}
            {" of "}
            {filteredOrders.length} filtered orders
            {" ("}
            {orders.length} total
            {")"}
          </div>

        </div>
      </main>

      <Footer />
    </>
  );
}

export default AdminOrders;
