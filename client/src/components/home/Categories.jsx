
import { motion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { Link } from "react-router-dom";

const categories = [
  {
    id: 1,
    name: "SHIRTS",
    subtitle: "EFFORTLESS ELEGANCE",
    image:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85",
    link: "/shop?category=shirts",
  },
  {
    id: 2,
    name: "T-SHIRTS",
    subtitle: "EVERYDAY ESSENTIALS",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
    link: "/shop?category=tshirts",
  },
  {
    id: 3,
    name: "TROUSERS",
    subtitle: "MODERN SILHOUETTES",
    image:
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=85",
    link: "/shop?category=trousers",
  },
  {
    id: 4,
    name: "JACKETS",
    subtitle: "LAYER YOUR STYLE",
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85",
    link: "/shop?category=jackets",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: "easeOut",
    },
  },
};

const Categories = () => {
  return (
    <section className="categories-section" id="categories">

      {/* Section Header */}
      <div className="categories-header">
        <div>
          <span className="section-eyebrow">
            CURATED FOR YOU
          </span>

          <h2 className="section-title">
            SHOP BY <span>CATEGORY.</span>
          </h2>
        </div>

        <Link to="/shop" className="categories-view-all">
          VIEW ALL COLLECTIONS
          <FiArrowUpRight />
        </Link>
      </div>

      {/* Category Grid */}
      <motion.div
        className="categories-grid"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
      >
        {categories.map((category) => (
          <motion.div
            key={category.id}
            variants={cardVariants}
            className="category-card"
          >
            <Link to={category.link} className="category-link">

              <div className="category-image-wrapper">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                />

                <div className="category-overlay" />

                <div className="category-content">
                  <span>{category.subtitle}</span>

                  <h3>{category.name}</h3>

                  <div className="category-arrow">
                    <FiArrowUpRight />
                  </div>
                </div>
              </div>

            </Link>
          </motion.div>
        ))}
      </motion.div>

    </section>
  );
};

export default Categories;
