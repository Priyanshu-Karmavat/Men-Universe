
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiUser,
  FiMail,
  FiLock,
  FiArrowRight,
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      navigate("/");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to create account. Please try again."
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
          <div className="auth-image auth-register-image">
            <div className="auth-image-content">
              <span>WELCOME TO MENUNIVERSE</span>
              <h2>Make every outfit count.</h2>
              <p>Build your signature style, one piece at a time.</p>
            </div>
          </div>

          <div className="auth-form-section">
            <div className="auth-form-wrapper">
              <span className="auth-eyebrow">JOIN THE COMMUNITY</span>
              <h1>Create account.</h1>
              <p className="auth-description">
                Create your account for a more personal shopping experience.
              </p>

              <form onSubmit={handleSubmit} className="auth-form">
                <label htmlFor="register-name">Full name</label>
                <div className="auth-input">
                  <FiUser />
                  <input
                    id="register-name"
                    type="text"
                    name="name"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={60}
                    required
                  />
                </div>

                <label htmlFor="register-email">Email address</label>
                <div className="auth-input">
                  <FiMail />
                  <input
                    id="register-email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <label htmlFor="register-password">Password</label>
                <div className="auth-input">
                  <FiLock />
                  <input
                    id="register-password"
                    type="password"
                    name="password"
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    maxLength={72}
                    required
                  />
                </div>

                <label htmlFor="confirm-password">Confirm password</label>
                <div className="auth-input">
                  <FiLock />
                  <input
                    id="confirm-password"
                    type="password"
                    name="confirmPassword"
                    placeholder="Re-enter your password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    minLength={8}
                    maxLength={72}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={loading}
                >
                  {loading ? "Creating account..." : "Create account"}
                  {!loading && <FiArrowRight />}
                </button>

                {message && <p className="auth-message">{message}</p>}
              </form>

              <p className="auth-switch">
                Already have an account? <Link to="/login">Sign in</Link>
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Register;
