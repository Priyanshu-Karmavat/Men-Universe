
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FiSearch,
  FiSliders,
  FiX,
  FiHeart,
  FiShoppingBag,
  FiChevronDown,
  FiCheck,
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/shop.css";
import useProducts from "../hooks/useProducts";
import { useCart } from "../context/CartContext";

const categories = ["All", "Shirts", "T-Shirts", "Trousers", "Jackets"];
const availableSizes = ["S", "M", "L", "XL", "XXL"];
const availableColors = ["Black", "White", "Blue", "Grey", "Green", "Beige"];

const categoryMap = {
  shirts: "Shirts",
  "t-shirts": "T-Shirts",
  trousers: "Trousers",
  jackets: "Jackets",
};

const colorValues = {
  Black: "#171717",
  White: "#ffffff",
  Blue: "#315b9a",
  Grey: "#929292",
  Green: "#496b4c",
  Beige: "#d7c4a5",
};

function formatPrice(price = 0) {
  return `₹${Number(price).toLocaleString("en-IN")}`;
}

function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    categoryMap[searchParams.get("category")] || "All"
  );
  const [sort, setSort] = useState("featured");

  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(5000);

  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [inStockOnly, setInStockOnly] = useState(false);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { toggleWishlist, isWishlisted } = useCart();

  // Fetch products from the MongoDB API.
  const {
    products,
    loading,
    error,
  } = useProducts({ limit: 50 });

  // Keep category selection in sync with the URL.
  useEffect(() => {
    const queryCategory = searchParams.get("category");
    setCategory(categoryMap[queryCategory] || "All");
  }, [searchParams]);

  const selectCategory = (value) => {
    setCategory(value);

    if (value === "All") {
      setSearchParams({});
    } else {
      setSearchParams({
        category: value.toLowerCase(),
      });
    }
  };

  const toggleSize = (size) => {
    setSelectedSizes((previous) =>
      previous.includes(size)
        ? previous.filter((item) => item !== size)
        : [...previous, size]
    );
  };

  const toggleColor = (color) => {
    setSelectedColors((previous) =>
      previous.includes(color)
        ? previous.filter((item) => item !== color)
        : [...previous, color]
    );
  };

  const clearFilters = () => {
    setCategory("All");
    setMinPrice(0);
    setMaxPrice(5000);
    setSelectedSizes([]);
    setSelectedColors([]);
    setInStockOnly(false);
    setSearch("");
    setSearchParams({});
  };

  // Filter and sort products fetched from MongoDB.
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== "All") {
      result = result.filter(
        (product) => product.category === category
      );
    }

    result = result.filter(
      (product) =>
        product.price >= minPrice &&
        product.price <= maxPrice
    );

    // Filter by size.
    if (selectedSizes.length > 0) {
      result = result.filter((product) =>
        selectedSizes.some((size) =>
          (product.sizes || []).includes(size)
        )
      );
    }

    // MongoDB colors are objects: { name, value }.
    if (selectedColors.length > 0) {
      result = result.filter((product) =>
        selectedColors.some((color) =>
          (product.colors || []).some(
            (productColor) => productColor.name === color
          )
        )
      );
    }

    // Filter by stock availability.
    if (inStockOnly) {
      result = result.filter((product) => product.inStock);
    }

    // Search by product name or category.
    if (search.trim()) {
      const searchTerm = search.toLowerCase().trim();

      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm) ||
          product.category.toLowerCase().includes(searchTerm)
      );
    }

    // Sort products.
    switch (sort) {
      case "featured":
        result.sort(
          (a, b) => Number(b.featured) - Number(a.featured)
        );
        break;

      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      default:
        break;
    }

    return result;
  }, [
    products,
    category,
    minPrice,
    maxPrice,
    selectedSizes,
    selectedColors,
    inStockOnly,
    search,
    sort,
  ]);

  const hasActiveFilters =
    category !== "All" ||
    minPrice > 0 ||
    maxPrice < 5000 ||
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    inStockOnly ||
    search.trim() !== "";

  const removeSize = (size) => {
    setSelectedSizes((previous) =>
      previous.filter((item) => item !== size)
    );
  };

  const removeColor = (color) => {
    setSelectedColors((previous) =>
      previous.filter((item) => item !== color)
    );
  };

  // Shared filter panel for desktop and mobile.
  const FilterContent = () => (
    <div className="filter-content">
      <div className="filter-group">
        <h3 className="filter-heading">Categories</h3>

        <div className="category-filter-list">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={`category-filter-btn ${
                category === item ? "active" : ""
              }`}
              onClick={() => selectCategory(item)}
            >
              <span>{item}</span>
              {category === item && <FiCheck />}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3 className="filter-heading">Price Range</h3>

        <div className="price-range-values">
          <span>{formatPrice(minPrice)}</span>
          <span>{formatPrice(maxPrice)}</span>
        </div>

        <label className="range-label" htmlFor="min-price">
          Minimum price
        </label>

        <input
          id="min-price"
          className="price-range-slider"
          type="range"
          min="0"
          max="5000"
          step="100"
          value={minPrice}
          onChange={(event) =>
            setMinPrice(
              Math.min(Number(event.target.value), maxPrice)
            )
          }
        />

        <label className="range-label" htmlFor="max-price">
          Maximum price
        </label>

        <input
          id="max-price"
          className="price-range-slider"
          type="range"
          min="0"
          max="5000"
          step="100"
          value={maxPrice}
          onChange={(event) =>
            setMaxPrice(
              Math.max(Number(event.target.value), minPrice)
            )
          }
        />
      </div>

      <div className="filter-group">
        <h3 className="filter-heading">Sizes</h3>

        <div className="size-filter-list">
          {availableSizes.map((size) => (
            <button
              type="button"
              key={size}
              className={`size-filter-btn ${
                selectedSizes.includes(size) ? "active" : ""
              }`}
              onClick={() => toggleSize(size)}
              aria-pressed={selectedSizes.includes(size)}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3 className="filter-heading">Colors</h3>

        <div className="color-filter-list">
          {availableColors.map((color) => (
            <button
              type="button"
              key={color}
              className={`color-filter-btn ${
                selectedColors.includes(color) ? "active" : ""
              }`}
              onClick={() => toggleColor(color)}
              aria-label={color}
              title={color}
              aria-pressed={selectedColors.includes(color)}
            >
              <span
                className="color-swatch"
                style={{ backgroundColor: colorValues[color] }}
              />

              <span className="color-name">{color}</span>

              {selectedColors.includes(color) && <FiCheck />}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <label className="stock-filter">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) =>
              setInStockOnly(event.target.checked)
            }
          />

          <span>In stock only</span>
        </label>
      </div>

      <button
        type="button"
        className="clear-filters-btn"
        onClick={clearFilters}
      >
        Clear all filters
      </button>
    </div>
  );

  return (
    <>
      <Navbar />

      <main className="shop-page">
        <section className="shop-header">
          <div className="shop-header-content">
            <p className="shop-eyebrow">
              THE MENUNIVERSE COLLECTION
            </p>

            <h1>Discover Your Style</h1>

            <p className="shop-header-description">
              Thoughtfully selected essentials. Timeless style.
              Made for you.
            </p>
          </div>
        </section>

        <section className="shop-container">
          <div className="shop-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Shop</span>

            {category !== "All" && (
              <>
                <span>/</span>
                <span>{category}</span>
              </>
            )}
          </div>

          <div className="shop-toolbar">
            <div className="shop-results-count">
              <strong>
                {loading ? "..." : filteredProducts.length}
              </strong>{" "}
              {filteredProducts.length === 1
                ? "product"
                : "products"}
            </div>

            <div className="shop-toolbar-actions">
              <div className="shop-search">
                <FiSearch />

                <input
                  type="search"
                  placeholder="Search products..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  aria-label="Search products"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <FiX />
                  </button>
                )}
              </div>

              <button
                type="button"
                className="mobile-filter-trigger"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <FiSliders />
                Filters
              </button>

              <div className="shop-sort">
                <label htmlFor="shop-sort-select">
                  Sort by:
                </label>

                <div className="shop-sort-select-wrap">
                  <select
                    id="shop-sort-select"
                    value={sort}
                    onChange={(event) =>
                      setSort(event.target.value)
                    }
                  >
                    <option value="featured">Featured</option>
                    <option value="price-low">
                      Price: Low to High
                    </option>
                    <option value="price-high">
                      Price: High to Low
                    </option>
                    <option value="name">Name</option>
                  </select>

                  <FiChevronDown />
                </div>
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="active-filters">
              <span className="active-filters-label">
                Active filters:
              </span>

              {category !== "All" && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => selectCategory("All")}
                >
                  {category} <FiX />
                </button>
              )}

              {(minPrice > 0 || maxPrice < 5000) && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => {
                    setMinPrice(0);
                    setMaxPrice(5000);
                  }}
                >
                  {formatPrice(minPrice)} – {formatPrice(maxPrice)}
                  <FiX />
                </button>
              )}

              {selectedSizes.map((size) => (
                <button
                  type="button"
                  key={size}
                  className="filter-chip"
                  onClick={() => removeSize(size)}
                >
                  Size: {size} <FiX />
                </button>
              ))}

              {selectedColors.map((color) => (
                <button
                  type="button"
                  key={color}
                  className="filter-chip"
                  onClick={() => removeColor(color)}
                >
                  {color} <FiX />
                </button>
              ))}

              {inStockOnly && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => setInStockOnly(false)}
                >
                  In stock <FiX />
                </button>
              )}

              {search.trim() && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => setSearch("")}
                >
                  Search: {search} <FiX />
                </button>
              )}

              <button
                type="button"
                className="active-filters-clear"
                onClick={clearFilters}
              >
                Clear all
              </button>
            </div>
          )}

          <div className="shop-layout">
            <aside className="shop-sidebar">
              <div className="shop-sidebar-heading">
                <h2>Filters</h2>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                  >
                    Clear
                  </button>
                )}
              </div>

              <FilterContent />
            </aside>

            <div className="shop-products-area">
              {loading && (
                <div className="shop-message">
                  Loading MenUniverse products...
                </div>
              )}

              {error && (
                <div className="shop-message shop-error">
                  {error}
                </div>
              )}

              {!loading && !error && (
                <>
                  {filteredProducts.length > 0 ? (
                    <div className="shop-products-grid">
                      {filteredProducts.map((product) => (
                        <article
                          className="shop-product-card"
                          key={product.id}
                        >
                          <div className="shop-product-image-wrap">
                            <Link
                              to={`/product/${product.id}`}
                              className="shop-product-image-link"
                            >
                              <img
                                src={product.image}
                                alt={product.name}
                                className="shop-product-image"
                                loading="lazy"
                              />
                            </Link>

                            {product.badge && (
                              <span className="shop-product-badge">
                                {product.badge}
                              </span>
                            )}

                            <button
                              type="button"
                              className={`shop-wishlist-btn ${
                                isWishlisted(product.id)
                                  ? "active"
                                  : ""
                              }`}
                              onClick={() =>
                                toggleWishlist(product.id)
                              }
                              aria-label={
                                isWishlisted(product.id)
                                  ? "Remove from wishlist"
                                  : "Add to wishlist"
                              }
                              aria-pressed={isWishlisted(
                                product.id
                              )}
                            >
                              <FiHeart />
                            </button>

                            {!product.inStock && (
                              <span className="shop-out-of-stock">
                                Out of stock
                              </span>
                            )}

                            <Link
                              to={`/product/${product.id}`}
                              className="shop-quick-view"
                            >
                              View Product
                            </Link>
                          </div>

                          <div className="shop-product-info">
                            <p className="shop-product-category">
                              {product.category}
                            </p>

                            <Link
                              to={`/product/${product.id}`}
                              className="shop-product-name"
                            >
                              {product.name}
                            </Link>

                            <div className="shop-product-bottom">
                              <span className="shop-product-price">
                                {formatPrice(product.price)}
                              </span>

                              <Link
                                to={`/product/${product.id}`}
                                className="shop-product-bag-btn"
                                aria-label={`View ${product.name}`}
                              >
                                <FiShoppingBag />
                              </Link>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="shop-empty-state">
                      <div className="shop-empty-icon">
                        <FiSearch />
                      </div>

                      <h2>No products found</h2>

                      <p>
                        We couldn't find products matching your
                        selected filters. Try changing your search
                        or filters.
                      </p>

                      <button
                        type="button"
                        onClick={clearFilters}
                      >
                        Clear Filters
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        {mobileFiltersOpen && (
          <div
            className="mobile-filter-overlay"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <div
              className="mobile-filter-drawer"
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Product filters"
            >
              <div className="mobile-filter-header">
                <h2>Filters</h2>

                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                >
                  <FiX />
                </button>
              </div>

              <div className="mobile-filter-body">
                <FilterContent />
              </div>

              <div className="mobile-filter-footer">
                <button
                  type="button"
                  className="mobile-filter-clear"
                  onClick={clearFilters}
                >
                  Clear all
                </button>

                <button
                  type="button"
                  className="mobile-filter-apply"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  Show {filteredProducts.length} products
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

export default Shop;
