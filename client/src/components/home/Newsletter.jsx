
import { useState } from "react";
import { motion } from "framer-motion";
import { FiArrowRight, FiMail } from "react-icons/fi";
import api from "../../services/api";

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    try {
      setStatus("loading");
      setMessage("");

      const response = await api.post("/newsletter/subscribe", {
        email: email.trim(),
      });

      setStatus("success");
      setMessage(response.data.message);
      setEmail("");
    } catch (error) {
      setStatus("error");

      setMessage(
        error.response?.data?.message ||
          "Unable to subscribe right now. Please try again."
      );
    }
  };

  return (
    <section id="newsletter" className="newsletter-section">
      <motion.div
        className="newsletter-container"
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7 }}
      >
        <div className="newsletter-icon">
          <FiMail />
        </div>

        <span className="newsletter-eyebrow">
          THE MENUNIVERSE COMMUNITY
        </span>

        <h2>
          STYLE STARTS <br />
          <span>WITH YOU.</span>
        </h2>

        <p>
          Get exclusive access to new collections, special offers,
          and style inspiration. Delivered straight to your inbox.
        </p>

        {status === "success" ? (
          <div className="newsletter-success" role="status">
            {message}
          </div>
        ) : (
          <form
            className="newsletter-form"
            onSubmit={handleSubmit}
          >
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "error") {
                  setStatus("idle");
                  setMessage("");
                }
              }}
              required
              disabled={status === "loading"}
            />

            <button
              type="submit"
              aria-label="Subscribe"
              disabled={status === "loading"}
            >
              {status === "loading" ? (
                "SUBSCRIBING..."
              ) : (
                <>
                  SUBSCRIBE <FiArrowRight />
                </>
              )}
            </button>
          </form>
        )}

        {status === "error" && (
          <p className="text-red-600 mt-3" role="alert">
            {message}
          </p>
        )}

        <span className="newsletter-note">
          NO SPAM. JUST GOOD STYLE. UNSUBSCRIBE ANYTIME.
        </span>
      </motion.div>
    </section>
  );
};

export default Newsletter;
