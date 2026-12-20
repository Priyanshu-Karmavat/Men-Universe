
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMail, FiLock, FiArrowRight } from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await login(form);
      navigate("/");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="auth-page">
        <section className="auth-container">
          <div className="auth-image auth-login-image">
            <div className="auth-image-content">
              <span>MENUNIVERSE COLLECTION</span>
              <h2>Style is a way to say who you are.</h2>
              <p>Discover a wardrobe that speaks for you.</p>
            </div>
          </div>

          <div className="auth-form-section">
            <div className="auth-form-wrapper">
              <span className="auth-eyebrow">WELCOME BACK</span>
              <h1>Sign in.</h1>
              <p className="auth-description">
                Sign in to access your account and continue exploring.
              </p>

              <form onSubmit={handleSubmit} className="auth-form">
                <label htmlFor="login-email">Email address</label>
                <div className="auth-input">
                  <FiMail />
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <label htmlFor="login-password">Password</label>
                <div className="auth-input">
                  <FiLock />
                  <input
                    id="login-password"
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign in"}
                  {!loading && <FiArrowRight />}
                </button>

                {message && <p className="auth-message">{message}</p>}
              </form>

              <p className="auth-switch">
                Don't have an account? <Link to="/register">Create account</Link>
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Login;
