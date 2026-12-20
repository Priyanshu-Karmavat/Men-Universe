
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FiUsers,
  FiSearch,
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { getAllCustomers } from "../services/adminUserService";

import "../styles/admin-customers.css";

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCustomers: 0,
    limit: 10,
  });

  const fetchCustomers = async (searchTerm = "", page = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllCustomers(searchTerm, page, 10);

      setCustomers(response.customers || []);
      setPagination(
        response.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalCustomers: 0,
          limit: 10,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers(search, currentPage);
  }, [currentPage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchCustomers(search, 1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const startIndex =
    pagination.totalCustomers === 0
      ? 0
      : (currentPage - 1) * pagination.limit + 1;

  const endIndex = Math.min(
    currentPage * pagination.limit,
    pagination.totalCustomers
  );

  return (
    <>
      <Navbar />

      <main className="admin-customers-page">
        <div className="admin-customers-container">

          <Link to="/admin" className="admin-customers-back">
            <FiArrowLeft />
            Back to Dashboard
          </Link>

          <div className="admin-customers-header">
            <div>
              <span className="admin-customers-eyebrow">
                CUSTOMER MANAGEMENT
              </span>

              <h1>Customers</h1>

              <p>
                Manage and view your MenUniverse customers.
              </p>
            </div>

            <div className="admin-customers-total">
              <FiUsers />

              <div>
                <strong>{pagination.totalCustomers}</strong>
                <span>Total Customers</span>
              </div>
            </div>
          </div>

          <div className="admin-customers-toolbar">
            <div className="admin-customers-search">
              <FiSearch />

              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="admin-customers-error">
              {error}
            </div>
          )}

          <div className="admin-customers-table-wrapper">
            {loading ? (
              <div className="admin-customers-message">
                Loading customers...
              </div>
            ) : customers.length === 0 ? (
              <div className="admin-customers-message">
                No customers found.
              </div>
            ) : (
              <table className="admin-customers-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Joined Date</th>
                    <th>Account Type</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer._id}>
                      <td>
                        <div className="admin-customer-name">
                          <div className="admin-customer-avatar">
                            {customer.name?.charAt(0).toUpperCase()}
                          </div>

                          <span>{customer.name}</span>
                        </div>
                      </td>

                      <td>{customer.email}</td>

                      <td>{formatDate(customer.createdAt)}</td>

                      <td>
                        <span className="admin-customer-role">
                          Customer
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {!loading && pagination.totalCustomers > 0 && (
            <div className="admin-customers-pagination">
              <span>
                Showing {startIndex}–{endIndex} of{" "}
                {pagination.totalCustomers} customers
              </span>

              <div className="admin-customers-pagination-controls">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    setCurrentPage((prev) => prev - 1)
                  }
                >
                  <FiChevronLeft />
                  Previous
                </button>

                <span>
                  Page {currentPage} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={
                    currentPage >= pagination.totalPages
                  }
                  onClick={() =>
                    setCurrentPage((prev) => prev + 1)
                  }
                >
                  Next
                  <FiChevronRight />
                </button>
              </div>
            </div>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
};

export default AdminCustomers;
