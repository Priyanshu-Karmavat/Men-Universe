const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const {
  getAllOrders,
  getAdminOrderById,
  updateOrderStatus,
} = require("../controllers/adminOrderController");

// Admin-only access
router.use(protect);
router.use(admin);

// Get all orders
router.get("/", getAllOrders);

router.get("/:id", getAdminOrderById);

// Update order status
router.put("/:id/status", updateOrderStatus);

module.exports = router;