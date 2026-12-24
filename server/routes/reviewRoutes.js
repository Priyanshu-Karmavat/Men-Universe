const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createReview,
  getProductReviews,
} = require("../controllers/reviewController");

// Public: Get reviews for a product
router.get("/:productId", getProductReviews);

// Protected: Submit a review
router.post("/:productId", protect, createReview);

module.exports = router;