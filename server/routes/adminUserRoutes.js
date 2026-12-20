const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const {
  getAllCustomers,
} = require("../controllers/adminUserController");

// Protect all routes
router.use(protect);
router.use(admin);

// Get all customers
router.get("/", getAllCustomers);

module.exports = router;