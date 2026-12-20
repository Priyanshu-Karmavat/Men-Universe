
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FiUsers,
  FiPackage,
  FiShoppingBag,
  FiDollarSign,
  FiArrowRight,
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { getDashboardStats } from "../services/adminService";

import "../styles/admin-dashboard.css";

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDashboardStats();
        setDashboard(response);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load admin dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const stats = [
    {
      title: "Total Customers",
      value: dashboard?.stats?.totalCustomers || 0,
      icon: <FiUsers />,
    },
    {
      title: "Active Products",
      value: dashboard?.stats?.totalProducts || 0,
      icon: <FiPackage />,
    },
    {
      title: "Total Orders",
      value: dashboard?.stats?.totalOrders || 0,
      icon: <FiShoppingBag />,
    },
    {
      title: "Total Sales",
      value: formatPrice(dashboard?.stats?.totalSales),
      icon: <FiDollarSign />,
    },
  ];

  const quickActions = [
    {
      title: "Manage Products",
      description: "Add, edit, remove products and manage inventory.",
      icon: <FiPackage />,
      link: "/admin/products",
    },
    {
      title: "Manage Orders",
      description: "View orders and update their delivery status.",
      icon: <FiShoppingBag />,
      link: "/admin/orders",
    },
    {
      title: "Manage Customers",
      description: "View registered customers and search accounts.",
      icon: <FiUsers />,
      link: "/admin/customers",
    },
  ];

  return (
    <>
      <Navbar />

      <main className="admin-dashboard">
        <div className="admin-dashboard-container">
          <div className="admin-dashboard-heading">
            <span>MENUNIVERSE / ADMINISTRATION</span>
            <h1>Admin Dashboard</h1>
            <p>Manage your store and monitor its performance.</p>
          </div>

          {loading ? (
            <div className="admin-dashboard-loading">
              Loading dashboard...
            </div>
          ) : error ? (
            <div className="admin-dashboard-error">
              {error}
            </div>
          ) : (
            <>
              {/* Dashboard Statistics */}
              <div className="admin-stats-grid">
                {stats.map((stat) => (
                  <div
                    className="admin-stat-card"
                    key={stat.title}
                  >
                    <div className="admin-stat-icon">
                      {stat.icon}
                    </div>

                    <div>
                      <span>{stat.title}</span>
                      <h2>{stat.value}</h2>
                    </div>
                  </div>
                ))}
              </div>

              {/* Admin Quick Actions */}
              <section className="admin-quick-actions">
                {quickActions.map((action) => (
                  <Link
                    to={action.link}
                    className="admin-quick-action"
                    key={action.title}
                  >
                    <div className="admin-quick-action-icon">
                      {action.icon}
                    </div>

                    <div>
                      <h3>{action.title}</h3>
                      <p>{action.description}</p>
                    </div>

                    <FiArrowRight className="admin-quick-action-arrow" />
                  </Link>
                ))}
              </section>

              {/* Recent Orders */}
              <section className="admin-recent-orders">
                <div className="admin-section-heading">
                  <div>
                    <span>STORE ACTIVITY</span>
                    <h2>Recent Orders</h2>
                  </div>

                  <Link to="/admin/orders">
                    VIEW ALL <FiArrowRight />
                  </Link>
                </div>

                {dashboard?.recentOrders?.length > 0 ? (
                  <div className="admin-orders-table-wrapper">
                    <table className="admin-orders-table">
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Order Date</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {dashboard.recentOrders.map((order) => (
                          <tr key={order._id}>
                            <td>
                              <strong>
                                {order.user?.name || "Customer"}
                              </strong>

                              <small>
                                {order.user?.email || ""}
                              </small>
                            </td>

                            <td>
                              {new Date(
                                order.createdAt
                              ).toLocaleDateString("en-IN")}
                            </td>

                            <td>
                              {formatPrice(order.totalPrice)}
                            </td>

                            <td>
                              <span
                                className={`admin-order-status ${
                                  order.orderStatus
                                    .toLowerCase()
                                    .replace(/\s+/g, "-")
                                }`}
                              >
                                {order.orderStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="admin-no-orders">
                    No orders found.
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default AdminDashboard;
