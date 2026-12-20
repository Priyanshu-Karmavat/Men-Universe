
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiArrowDown } from "react-icons/fi";

const Hero = () => {
  return (
    <section className="hero-section relative overflow-hidden">
      {/* Background Image */}
      <div className="hero-image">
        <img
          src="https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=2000&q=90"
          alt="MenUniverse men's fashion collection"
        />
      </div>

      {/* Dark Overlay */}
      <div className="hero-overlay" />

      {/* Hero Content */}
      <div className="hero-content relative z-10">

        <motion.span
          className="hero-tag"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          THE NEW STANDARD OF STYLE
        </motion.span>

        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 45 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          ELEVATE
          <br />
          YOUR <span>STYLE.</span>
        </motion.h1>

        <motion.p
          className="hero-description"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          Discover timeless essentials and modern silhouettes.
          Designed for those who define their own style.
        </motion.p>

        <motion.div
          className="hero-buttons"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <Link to="/shop" className="hero-btn hero-btn-primary">
            EXPLORE COLLECTION
            <FiArrowUpRight />
          </Link>

          <Link to="/new-arrivals" className="hero-btn hero-btn-secondary">
            NEW ARRIVALS
          </Link>
        </motion.div>

      </div>

      {/* Bottom Information */}
      <motion.div
        className="hero-bottom"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <span>EST. FOR THE MODERN MAN</span>

        <a href="#categories" className="hero-scroll">
          SCROLL TO DISCOVER <FiArrowDown />
        </a>

        <span>01 — 03</span>
      </motion.div>

    </section>
  );
};

export default Hero;
