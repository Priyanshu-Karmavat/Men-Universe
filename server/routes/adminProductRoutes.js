const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const {
  adminGetProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

// Protect every route with authentication and admin authorization
router.use(protect);
router.use(admin);

// GET all products
router.get("/", adminGetProducts);

// CREATE product
router.post("/", createProduct);

// UPDATE product
router.put("/:id", updateProduct);

// SOFT DELETE product
router.delete("/:id", deleteProduct);

module.exports = router;