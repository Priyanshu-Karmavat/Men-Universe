
const User = require("../models/User");

// @desc    Get all customers
// @route   GET /api/admin/users
// @access  Admin
exports.getAllCustomers = async (req, res) => {
  try {
    const { search = "", page = 1, limit = 10 } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(50, Math.max(1, Number(limit) || 10));

    const filter = {
      role: "customer",
    };

    if (search.trim()) {
      const safeSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const totalCustomers = await User.countDocuments(filter);

    const customers = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    res.status(200).json({
      success: true,
      customers,
      pagination: {
        currentPage,
        totalPages: Math.ceil(totalCustomers / perPage),
        totalCustomers,
        limit: perPage,
      },
    });
  } catch (error) {
    console.error("Get customers error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch customers.",
    });
  }
};
