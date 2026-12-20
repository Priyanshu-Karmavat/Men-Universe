
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiTrash2 } from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";
import { getProducts } from "../services/productService";
import { adaptProducts } from "../utils/productAdapter";

import "../styles/cart-wishlist.css";

function formatPrice(price) {
  return `₹${Number(price || 0).toLocaleString("en-IN")}`;
}

function Wishlist() {
  const { wishlist, toggleWishlist } = useCart();

  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchWishlistProducts = async () => {
      try {
        setLoading(true);
        setError("");

        if (wishlist.length === 0) {
          setWishlistProducts([]);
          return;
        }

        const data = await getProducts({ limit: 50 });

        const allProducts = adaptProducts(data.products || []);

        const savedProducts = allProducts.filter((product) =>
          wishlist.includes(String(product.id))
        );

        if (!cancelled) {
          setWishlistProducts(savedProducts);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load your wishlist. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchWishlistProducts();

    return () => {
      cancelled = true;
    };
  }, [wishlist]);

  const handleRemove = (productId) => {
    toggleWishlist(productId);
  };

  return (
    <>
      <Navbar />

      <main className="shopping-page">
        <div className="shopping-page-container">

          <div className="shopping-page-heading">
            <p>YOUR FAVORITES</p>
            <h1>My Wishlist</h1>
            <span>{wishlist.length} saved products</span>
          </div>

          {loading ? (
            <div className="shopping-empty">
              <p>Loading your wishlist...</p>
            </div>
          ) : error ? (
            <div className="shopping-empty">
              <h2>Something went wrong</h2>
              <p>{error}</p>
              <Link to="/shop">Continue Shopping</Link>
            </div>
          ) : wishlistProducts.length === 0 ? (
            <div className="shopping-empty">
              <FiHeart />

              <h2>Your wishlist is empty</h2>

              <p>
                Save your favorite pieces here and find them anytime.
              </p>

              <Link to="/shop">Explore Collection</Link>
            </div>
          ) : (
            <div className="wishlist-grid">
              {wishlistProducts.map((product) => (
                <article
                  className="wishlist-card"
                  key={product.id}
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="wishlist-image"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                    />
                  </Link>

                  <div className="wishlist-card-info">
                    <p>{product.category}</p>

                    <Link to={`/product/${product.id}`}>
                      <h2>{product.name}</h2>
                    </Link>

                    <strong>{formatPrice(product.price)}</strong>

                    <div className="wishlist-card-actions">
                      <Link to={`/product/${product.id}`}>
                        View Product
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleRemove(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                      >
                        <FiTrash2 />
                        Remove
                      </button>
                    </div>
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
}

export default Wishlist;
