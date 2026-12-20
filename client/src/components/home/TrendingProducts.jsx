
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import {
  FiHeart,
  FiShoppingBag,
  FiArrowUpRight,
  FiCheck,
} from "react-icons/fi";

import { getFeaturedProducts } from "../../services/productService";
import { adaptProducts } from "../../utils/productAdapter";
import { useCart } from "../../context/CartContext";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
};

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN");

const TrendingProducts = () => {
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

    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getFeaturedProducts();

        if (!cancelled) {
          setProducts(adaptProducts(data.products || []));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load trending products. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchFeaturedProducts();

    return () => {
      cancelled = true;
    };
  }, []);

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
    <section className="trending-section">
      {/* Section Header */}
      <div className="trending-header">
        <div>
          <span className="section-eyebrow">
            THE MenUniverse EDIT
          </span>

          <h2 className="section-title">
            TRENDING <span>NOW.</span>
          </h2>

          <p className="trending-subtitle">
            Pieces that define the season.
            Made for everyday distinction.
          </p>
        </div>

        <Link to="/shop" className="trending-view-all">
          EXPLORE ALL
          <FiArrowUpRight />
        </Link>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="trending-grid">
          {[1, 2, 3, 4].map((item) => (
            <div className="product-card" key={item}>
              <div className="product-image-wrapper animate-pulse bg-gray-200" />
              <div className="product-info">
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
      ) : products.length === 0 ? (
        <p className="text-center py-12">
          No trending products available right now.
        </p>
      ) : (
        <motion.div
          className="trending-grid"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          {products.map((product) => {
            const wishlisted = isWishlisted(product.id);
            const added = addedProducts.includes(product.id);
            const mainImage =
              product.images?.[0] || product.image;
            const hoverImage =
              product.images?.[1] || mainImage;

            return (
              <motion.article
                key={product.id}
                variants={cardVariants}
                className="product-card"
              >
                {/* Product Image */}
                <div className="product-image-wrapper">
                  <Link to={`/product/${product.id}`}>
                    <img
                      className="product-main-image"
                      src={mainImage}
                      alt={product.name}
                      loading="lazy"
                    />

                    <img
                      className="product-hover-image"
                      src={hoverImage}
                      alt={`${product.name} alternate view`}
                      loading="lazy"
                    />
                  </Link>

                  {/* Badge */}
                  {product.badge && (
                    <span
                      className={`product-badge ${
                        product.badge.toUpperCase() === "SALE"
                          ? "sale-badge"
                          : ""
                      }`}
                    >
                      {product.badge}
                    </span>
                  )}

                  {/* Wishlist */}
                  <button
                    className={`product-wishlist ${
                      wishlisted ? "wish-active" : ""
                    }`}
                    onClick={() => toggleWishlist(product)}
                    aria-label="Toggle wishlist"
                    aria-pressed={wishlisted}
                  >
                    <FiHeart />
                  </button>

                  {/* Quick Add */}
                  <button
                    className={`product-quick-add ${
                      added ? "added" : ""
                    }`}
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
                        <FiShoppingBag /> ADD TO BAG
                      </>
                    )}
                  </button>
                </div>

                {/* Product Information */}
                <div className="product-info">
                  <span className="product-category">
                    {product.category?.toUpperCase()}
                  </span>

                  <Link
                    to={`/product/${product.id}`}
                    className="product-name"
                  >
                    {product.name}
                  </Link>

                  <div className="product-price">
                    <span>
                      ₹{formatPrice(product.price)}
                    </span>

                    {product.originalPrice && (
                      <del>
                        ₹{formatPrice(product.originalPrice)}
                      </del>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      )}

      {/* Bottom Button */}
      <div className="trending-bottom">
        <Link to="/shop" className="trending-shop-btn">
          DISCOVER ALL PRODUCTS
          <FiArrowUpRight />
        </Link>
      </div>
    </section>
  );
};

export default TrendingProducts;
