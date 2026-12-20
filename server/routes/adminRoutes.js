
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");


const {
  getDashboardStats,
} = require("../controllers/adminController");

// All admin routes require authentication and admin role.
router.use(protect);
router.use(admin);

// Dashboard statistics
router.get("/dashboard", getDashboardStats);

module.exports = router;
