
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";

import {
  FiHeart,
  FiArrowUpRight,
  FiShoppingBag,
  FiCheck,
} from "react-icons/fi";

import { getProducts } from "../../services/productService";
import { adaptProducts } from "../../utils/productAdapter";
import { useCart } from "../../context/CartContext";

const filters = [
  { label: "All", value: "All" },
  { label: "Shirts", value: "Shirts" },
  { label: "T-Shirts", value: "T-Shirts" },
  { label: "Trousers", value: "Trousers" },
  { label: "Jackets", value: "Jackets" },
];

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN");

const NewArrivals = () => {
  const [activeFilter, setActiveFilter] = useState("All");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedProducts, setAddedProducts] = useState([]);

  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useCart();

  useEffect(() => {
    let cancelled = false;

    const fetchNewArrivals = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts({
          sort: "newest",
          limit: 8,
        });

        if (!cancelled) {
          setProducts(adaptProducts(data.products || []));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load new arrivals. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchNewArrivals();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeFilter === "All") {
      return products;
    }

    return products.filter(
      (product) => product.category === activeFilter
    );
  }, [products, activeFilter]);

  const handleAddToBag = (product) => {
    const size = product.sizes?.[0];
    const color = product.colors?.[0]?.name;

    if (!size || !color || !product.inStock) return;

    addToCart(product, size, color, 1);

    setAddedProducts((prev) =>
      prev.includes(product.id)
        ? prev
        : [...prev, product.id]
    );
  };

  return (
    <section className="new-arrivals-section">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">

        {/* Heading */}
        <div className="new-arrivals-heading">
          <div>
            <span className="section-eyebrow">
              JUST LANDED
            </span>

            <h2 className="new-arrivals-title">
              NEW <span>ARRIVALS.</span>
            </h2>

            <p className="new-arrivals-description">
              Fresh styles. Modern essentials. Made for the
              everyday man.
            </p>
          </div>

          <Link to="/shop" className="new-arrivals-view-all">
            VIEW ALL <FiArrowUpRight />
          </Link>
        </div>

        {/* Category Filters */}
        <div className="new-arrivals-filters">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`arrival-filter ${
                activeFilter === filter.value ? "active" : ""
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Products */}
        {loading ? (
          <div className="new-arrivals-grid">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="arrival-card">
                <div className="h-72 bg-gray-200 animate-pulse" />
                <div className="arrival-product-info">
                  <div className="h-3 w-20 bg-gray-200 animate-pulse mb-3" />
                  <div className="h-4 w-40 bg-gray-200 animate-pulse mb-3" />
                  <div className="h-4 w-24 bg-gray-200 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="text-center py-12 text-red-600">
            {error}
          </p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-center py-12">
            No products found in this category.
          </p>
        ) : (
          <motion.div layout className="new-arrivals-grid">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => {
                const wishlisted = isWishlisted(product.id);
                const added = addedProducts.includes(product.id);

                const mainImage =
                  product.images?.[0] || product.image;

                const hoverImage =
                  product.images?.[1] || mainImage;

                return (
                  <motion.article
                    layout
                    key={product.id}
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35 }}
                    className="arrival-card"
                  >
                    {/* Image */}
                    <div className="arrival-image-wrapper">
                      <Link to={`/product/${product.id}`}>
                        <img
                          src={mainImage}
                          alt={product.name}
                          className="arrival-image"
                          loading="lazy"
                        />

                        <img
                          src={hoverImage}
                          alt={`${product.name} alternate view`}
                          className="arrival-hover-image"
                          loading="lazy"
                        />
                      </Link>

                      <span className="arrival-badge">
                        NEW
                      </span>

                      {/* Wishlist */}
                      <button
                        className={`arrival-wishlist ${
                          wishlisted ? "liked" : ""
                        }`}
                        onClick={() => toggleWishlist(product)}
                        aria-label="Toggle wishlist"
                        aria-pressed={wishlisted}
                      >
                        <FiHeart
                          fill={
                            wishlisted
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>

                      {/* Add to Bag */}
                      <button
                        className="arrival-add-button"
                        onClick={() => handleAddToBag(product)}
                        disabled={added || !product.inStock}
                      >
                        {added ? (
                          <>
                            <FiCheck /> ADDED
                          </>
                        ) : !product.inStock ? (
                          "OUT OF STOCK"
                        ) : (
                          <>
                            <FiShoppingBag />
                            ADD TO BAG
                          </>
                        )}
                      </button>
                    </div>

                    {/* Product Information */}
                    <div className="arrival-product-info">
                      <span>
                        {product.category?.toUpperCase()}
                      </span>

                      <Link to={`/product/${product.id}`}>
                        <h3>{product.name}</h3>
                      </Link>

                      <p>
                        ₹{formatPrice(product.price)}
                      </p>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default NewArrivals;
