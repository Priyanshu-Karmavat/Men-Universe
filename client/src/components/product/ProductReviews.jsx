
import { useEffect, useState } from "react";
import { FiStar } from "react-icons/fi";

import {
  getProductReviews,
  createReview,
} from "../../services/reviewService";

import { useAuth } from "../../context/AuthContext";

import "../../styles/product-reviews.css";

const ProductReviews = ({ productId }) => {
  const { isAuthenticated } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  // Fetch reviews
  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProductReviews(productId);

      setReviews(response.reviews || []);
      setAverageRating(response.averageRating || 0);
      setTotalReviews(response.totalReviews || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load product reviews."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchReviews();
    }
  }, [productId]);

  // Render stars
  const renderStars = (value) => (
    <div className="product-review-stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <FiStar
          key={star}
          className={star <= value ? "filled" : ""}
        />
      ))}
    </div>
  );

  // Submit review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    setSubmitError("");
    setSubmitSuccess("");

    if (!isAuthenticated) {
      setSubmitError("Please log in to submit a review.");
      return;
    }

    if (rating < 1 || rating > 5) {
      setSubmitError("Please select a valid rating.");
      return;
    }

    if (comment.trim().length < 5) {
      setSubmitError("Review must contain at least 5 characters.");
      return;
    }

    if (comment.trim().length > 1000) {
      setSubmitError("Review cannot exceed 1000 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await createReview(productId, {
        rating,
        comment: comment.trim(),
      });

      setComment("");
      setRating(5);
      setSubmitSuccess("Your review was submitted successfully!");

      await fetchReviews();
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "Unable to submit your review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="product-reviews-section">

      {/* HEADING */}
      <div className="product-reviews-heading">
        <span>CUSTOMER FEEDBACK</span>
        <h2>Customer Reviews</h2>
        <p>Real feedback from MenUniverse customers.</p>
      </div>

      {/* REVIEW SUMMARY */}
      {!loading && totalReviews > 0 && (
        <div className="product-reviews-summary">
          <strong>{averageRating.toFixed(1)}</strong>

          <div>
            {renderStars(Math.round(averageRating))}

            <span>
              Based on {totalReviews}{" "}
              {totalReviews === 1 ? "review" : "reviews"}
            </span>
          </div>
        </div>
      )}

      {/* WRITE REVIEW */}
      <div className="product-review-form-container">
        <h3>Write a Review</h3>

        {isAuthenticated ? (
          <form
            className="product-review-form"
            onSubmit={handleSubmitReview}
          >
            <label> Your Rating </label>

            <div className="product-review-rating-input">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  className={star <= rating ? "active" : ""}
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                  aria-pressed={rating === star}
                >
                  <FiStar />
                </button>
              ))}
            </div>

            <label htmlFor="product-review-comment">
              Your Review
            </label>

            <textarea
              id="product-review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this product..."
              rows="5"
              minLength="5"
              maxLength="1000"
              required
            />

            <div className="product-review-character-count">
              {comment.length}/1000 characters
            </div>

            {submitError && (
              <p className="product-review-form-error">
                {submitError}
              </p>
            )}

            {submitSuccess && (
              <p className="product-review-form-success">
                {submitSuccess}
              </p>
            )}

            <button
              type="submit"
              className="product-review-submit"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        ) : (
          <p className="product-review-login-message">
            Please log in to write a review.
          </p>
        )}
      </div>

      {/* REVIEWS LIST */}
      <div className="product-reviews-list-container">
        <h3>Customer Feedback ({totalReviews})</h3>

        {loading ? (
          <div className="product-reviews-message">
            Loading reviews...
          </div>
        ) : error ? (
          <div className="product-reviews-message error">
            {error}
          </div>
        ) : reviews.length === 0 ? (
          <div className="product-reviews-message">
            No reviews yet. Be the first to share your experience!
          </div>
        ) : (
          <div className="product-reviews-list">
            {reviews.map((review) => (
              <article
                className="product-review-card"
                key={review._id}
              >
                <div className="product-review-top">
                  <div>
                    <h3>
                      {review.user?.name || "Customer"}
                    </h3>

                    <span>
                      {new Date(review.createdAt).toLocaleDateString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </span>
                  </div>

                  {renderStars(review.rating)}
                </div>

                <p>{review.comment}</p>
              </article>
            ))}
          </div>
        )}
      </div>

    </section>
  );
};

export default ProductReviews;
