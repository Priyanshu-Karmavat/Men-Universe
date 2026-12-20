import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiPackage,
  FiArrowLeft,
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { getAdminProducts, deleteProduct } from "../services/adminProductService";

import "../styles/admin-products.css";

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminProducts();
      setProducts(response.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      await deleteProduct(product._id);

      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item._id === product._id
            ? { ...item, active: false }
            : item
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to remove product."
      );
    }
  };

  return (
    <>
      <Navbar />

      <main className="admin-products-page">
        <div className="admin-products-container">
          <Link to="/admin" className="admin-back-link">
            <FiArrowLeft /> Back to Dashboard
          </Link>

          <div className="admin-products-header">
            <div>
              <span className="admin-products-eyebrow">
                INVENTORY MANAGEMENT
              </span>
              <h1>Products</h1>
              <p>Manage your MenUniverse product collection.</p>
            </div>

            <Link
              to="/admin/products/new"
              className="admin-add-product-button"
            >
              <FiPlus /> Add Product
            </Link>
          </div>

          <div className="admin-products-summary">
            <div>
              <FiPackage />
              <span>Total Products</span>
              <strong>{products.length}</strong>
            </div>

            <div>
              <span>Active Products</span>
              <strong>
                {products.filter((product) => product.active).length}
              </strong>
            </div>

            <div>
              <span>Inactive Products</span>
              <strong>
                {products.filter((product) => !product.active).length}
              </strong>
            </div>
          </div>

          {loading ? (
            <div className="admin-products-message">
              Loading products...
            </div>
          ) : error ? (
            <div className="admin-products-error">{error}</div>
          ) : products.length === 0 ? (
            <div className="admin-products-message">
              No products found.
            </div>
          ) : (
            <div className="admin-products-table-wrapper">
              <table className="admin-products-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div className="admin-product-info">
                          <img
                            src={product.images?.[0]}
                            alt={product.name}
                          />
                          <span>{product.name}</span>
                        </div>
                      </td>

                      <td>{product.category}</td>

                      <td>₹{product.price?.toLocaleString("en-IN")}</td>

                      <td>{product.stock}</td>

                      <td>
                        <span
                          className={`admin-product-status ${
                            product.active ? "active" : "inactive"
                          }`}
                        >
                          {product.active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-product-actions">
                          <Link
                            to={`/admin/products/edit/${product._id}`}
                            className="admin-product-edit"
                            aria-label={`Edit ${product.name}`}
                            title="Edit product"
                          >
                            <FiEdit2 />
                          </Link>

                          {product.active && (
                            <button
                              type="button"
                              onClick={() => handleDelete(product)}
                              className="admin-product-delete"
                              aria-label={`Remove ${product.name}`}
                              title="Remove product"
                            >
                              <FiTrash2 />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default AdminProducts;