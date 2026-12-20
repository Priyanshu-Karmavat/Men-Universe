
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";

const EditorialBanner = () => {
  return (
    <section className="editorial-section">

      {/* Background */}
      <div className="editorial-image">
        <img
          src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=2000&q=90"
          alt="MenUniverse editorial menswear campaign"
          loading="lazy"
        />
      </div>

      <div className="editorial-overlay" />

      {/* Content */}
      <div className="editorial-content">

        <motion.span
          className="editorial-eyebrow"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          THE ART OF DRESSING WELL
        </motion.span>

        <motion.h2
          className="editorial-title"
          initial={{ opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.15 }}
        >
          LESS, BUT
          <br />
          <span>BETTER.</span>
        </motion.h2>

        <motion.p
          className="editorial-description"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          A considered collection of timeless essentials.
          Designed with intention. Worn with confidence.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.45 }}
        >
          <Link to="/collections" className="editorial-btn">
            DISCOVER THE COLLECTION
            <FiArrowUpRight />
          </Link>
        </motion.div>

      </div>

      {/* Editorial Footer */}
      <div className="editorial-bottom">
        <span>MenUniverse — THE MODERN WARDROBE</span>
        <span>COLLECTION Nº 001</span>
      </div>

    </section>
  );
};

export default EditorialBanner;
