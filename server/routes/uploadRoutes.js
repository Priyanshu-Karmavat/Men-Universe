const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  uploadProductImages,
} = require("../controllers/uploadController");

// Admin-only image uploads
router.use(protect);
router.use(admin);

router.post(
  "/products",
  upload.array("images", 6),
  uploadProductImages
);

module.exports = router;