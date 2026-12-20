
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
} = require("../controllers/orderController");

router.use(protect);

router.post("/", createOrder);

router.get("/my-orders", getMyOrders);

// Cancel an order
router.put("/:id/cancel", cancelOrder);

// Get order details
router.get("/:id", getOrderById);

module.exports = router;
