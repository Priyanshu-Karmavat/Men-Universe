import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import {
  FiHeart,
  FiShoppingBag,
  FiTruck,
  FiRefreshCw,
  FiShield,
  FiChevronRight,
  FiMinus,
  FiPlus,
  FiCheck,
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import {
  getProductById,
  getProducts,
} from "../services/productService";

import ProductReviews from "../components/product/ProductReviews";

import {
  adaptProduct,
  adaptProducts,
} from "../utils/productAdapter";

import { useCart } from "../context/CartContext";

import "../styles/product-details.css";

function formatPrice(price) {
  return `₹${Number(price || 0).toLocaleString("en-IN")}`;
}

function ProductDetails() {
  const { id } = useParams();

  // Product data
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Product selection states
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);

  // UI states
  const [addedToBag, setAddedToBag] = useState(false);
  const [activeTab, setActiveTab] = useState("description");

  // Cart and wishlist context
  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useCart();

  // Fetch product from MongoDB
  useEffect(() => {
    let cancelled = false;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setRelatedProducts([]);

        const data = await getProductById(id);

        if (!data.product) {
          throw new Error("Product not found.");
        }

        if (!cancelled) {
          const formattedProduct = adaptProduct(data.product);

          setProduct(formattedProduct);
          setSelectedImage(0);
          setSelectedSize("");
          setSelectedColor("");
          setQuantity(1);
          setAddedToBag(false);
          setActiveTab("description");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Product could not be found."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Fetch related products from MongoDB
  useEffect(() => {
    if (!product) return;

    let cancelled = false;

    const fetchRelatedProducts = async () => {
      try {
        const data = await getProducts({
          category: product.category,
          limit: 5,
        });

        if (!cancelled) {
          const related = adaptProducts(data.products || []).filter(
            (item) => item.id !== product.id
          );

          setRelatedProducts(related.slice(0, 4));
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Related products error:", err);
          setRelatedProducts([]);
        }
      }
    };

    fetchRelatedProducts();

    return () => {
      cancelled = true;
    };
  }, [product]);

  // Wishlist status
  const wishlisted = product
    ? isWishlisted(product.id)
    : false;

  // Add product to cart
  const handleAddToBag = () => {
    if (!product || !product.inStock) return;

    if (!selectedSize) {
      alert("Please select a size.");
      return;
    }

    if (!selectedColor) {
      alert("Please select a color.");
      return;
    }

    const success = addToCart(
      product,
      selectedSize,
      selectedColor,
      quantity
    );

    if (success) {
      setAddedToBag(true);

      setTimeout(() => {
        setAddedToBag(false);
      }, 2500);
    }
  };

  // Quantity controls
  const increaseQuantity = () => {
    setQuantity((previous) => Math.min(previous + 1, 10));
  };

  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(previous - 1, 1));
  };

  // Loading screen
  if (loading) {
    return (
      <>
        <Navbar />

        <main className="product-not-found">
          <h1>Loading Product...</h1>
          <p>Please wait while we load your MenUniverse product.</p>
        </main>

        <Footer />
      </>
    );
  }

  // Error or product not found
  if (error || !product) {
    return (
      <>
        <Navbar />

        <main className="product-not-found">
          <h1>Product Not Found</h1>

          <p>
            {error ||
              "Sorry, this product may no longer be available."}
          </p>

          <Link to="/shop">Back to Shop</Link>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="product-details-page">
        <div className="product-details-container">

          {/* BREADCRUMB */}
          <div className="product-breadcrumb">
            <Link to="/">Home</Link>

            <FiChevronRight />

            <Link to="/shop">Shop</Link>

            <FiChevronRight />

            <span>{product.category}</span>

            <FiChevronRight />

            <span>{product.name}</span>
          </div>

          {/* MAIN PRODUCT SECTION */}
          <section className="product-main">

            {/* PRODUCT GALLERY */}
            <div className="product-gallery">

              <div className="product-thumbnails">
                {product.images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    className={`product-thumbnail ${
                      selectedImage === index ? "active" : ""
                    }`}
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View product image ${index + 1}`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                    />
                  </button>
                ))}
              </div>

              <div className="product-main-image">
                {product.badge && (
                  <span className="product-detail-badge">
                    {product.badge}
                  </span>
                )}

                <img
                  src={
                    product.images[selectedImage] || product.image
                  }
                  alt={product.name}
                />
              </div>
            </div>

            {/* PRODUCT INFORMATION */}
            <div className="product-information">

              <p className="product-detail-category">
                {product.category}
              </p>

              <h1>{product.name}</h1>

              <div className="product-detail-price">
                {formatPrice(product.price)}

                {product.originalPrice &&
                  product.originalPrice > product.price && (
                    <del>{formatPrice(product.originalPrice)}</del>
                  )}

                <span>Inclusive of all taxes</span>
              </div>

              <div className="product-detail-divider" />

              <p className="product-short-description">
                {product.description}
              </p>

              {/* COLORS */}
              <div className="product-option-section">
                <div className="product-option-heading">
                  <span>Color</span>

                  <strong>
                    {selectedColor || "Select a color"}
                  </strong>
                </div>

                <div className="product-color-options">
                  {product.colors.map((color) => (
                    <button
                      type="button"
                      key={color.name}
                      className={`product-color-option ${
                        selectedColor === color.name ? "active" : ""
                      }`}
                      style={{
                        "--swatch-color": color.value,
                      }}
                      onClick={() => setSelectedColor(color.name)}
                      aria-label={`Select ${color.name}`}
                      aria-pressed={selectedColor === color.name}
                      title={color.name}
                    >
                      <span />
                    </button>
                  ))}
                </div>
              </div>

              {/* SIZES */}
              <div className="product-option-section">
                <div className="product-option-heading">
                  <span>Select Size</span>

                  <button
                    type="button"
                    className="size-guide-link"
                    onClick={() =>
                      alert("Size guide will be available soon.")
                    }
                  >
                    Size Guide
                  </button>
                </div>

                <div className="product-size-options">
                  {product.sizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      className={`product-size-option ${
                        selectedSize === size ? "active" : ""
                      }`}
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selectedSize === size}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* QUANTITY */}
              <div className="product-option-section">
                <div className="product-option-heading">
                  <span>Quantity</span>
                </div>

                <div className="product-quantity-control">
                  <button
                    type="button"
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <FiMinus />
                  </button>

                  <span>{quantity}</span>

                  <button
                    type="button"
                    onClick={increaseQuantity}
                    disabled={quantity >= 10}
                    aria-label="Increase quantity"
                  >
                    <FiPlus />
                  </button>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="product-action-buttons">

                <button
                  type="button"
                  className="product-add-to-bag"
                  onClick={handleAddToBag}
                  disabled={!product.inStock}
                >
                  {addedToBag ? (
                    <>
                      <FiCheck />
                      Added to Bag
                    </>
                  ) : (
                    <>
                      <FiShoppingBag />

                      {product.inStock
                        ? "ADD TO BAG"
                        : "OUT OF STOCK"}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className={`product-wishlist ${
                    wishlisted ? "active" : ""
                  }`}
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={
                    wishlisted
                      ? "Remove from wishlist"
                      : "Add to wishlist"
                  }
                  aria-pressed={wishlisted}
                >
                  <FiHeart />
                </button>

              </div>

              {addedToBag && (
                <p className="product-success-message">
                  Product added successfully!
                </p>
              )}

              {/* DELIVERY INFORMATION */}
              <div className="product-benefits">

                <div className="product-benefit">
                  <FiTruck />

                  <div>
                    <strong>Delivery Information</strong>
                    <span>
                      Delivery details available at checkout.
                    </span>
                  </div>
                </div>

                <div className="product-benefit">
                  <FiRefreshCw />

                  <div>
                    <strong>Easy Returns</strong>
                    <span>
                      Return policy details coming soon.
                    </span>
                  </div>
                </div>

                <div className="product-benefit">
                  <FiShield />

                  <div>
                    <strong>Secure Shopping</strong>
                    <span>
                      Shop with confidence at MenUniverse.
                    </span>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* PRODUCT DESCRIPTION TABS */}
          <section className="product-extra-information">

            <div className="product-tabs">
              <button
                type="button"
                className={
                  activeTab === "description" ? "active" : ""
                }
                onClick={() => setActiveTab("description")}
              >
                Description
              </button>

              <button
                type="button"
                className={
                  activeTab === "details" ? "active" : ""
                }
                onClick={() => setActiveTab("details")}
              >
                Product Details
              </button>
            </div>

            <div className="product-tab-content">
              {activeTab === "description" ? (
                <p>{product.description}</p>
              ) : (
                <ul>
                  {product.details.map((detail, index) => (
                    <li key={`${detail}-${index}`}>
                      {detail}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* CUSTOMER REVIEWS */}
          <ProductReviews productId={product.id} />

          {/* RELATED PRODUCTS */}
          {relatedProducts.length > 0 && (
            <section className="related-products">

              <div className="related-products-heading">
                <p>YOU MAY ALSO LIKE</p>
                <h2>Complete Your Look</h2>
              </div>

              <div className="related-products-grid">
                {relatedProducts.map((item) => (
                  <Link
                    to={`/product/${item.id}`}
                    className="related-product-card"
                    key={item.id}
                  >
                    <div className="related-product-image">
                      <img
                        src={item.image}
                        alt={item.name}
                      />
                    </div>

                    <p>{item.category}</p>

                    <h3>{item.name}</h3>

                    <strong>
                      {formatPrice(item.price)}
                    </strong>
                  </Link>
                ))}
              </div>
            </section>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}

export default ProductDetails;
