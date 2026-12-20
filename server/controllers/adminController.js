
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Admin
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalCustomers,
      totalProducts,
      totalOrders,
      salesResult,
      recentOrders,
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),

      Product.countDocuments({ active: true }),

      Order.countDocuments(),

      Order.aggregate([
        {
          $match: {
            orderStatus: { $ne: "Cancelled" },
            paymentStatus: "Paid",
          },
        },
        {
          $group: {
            _id: null,
            totalSales: { $sum: "$totalPrice" },
          },
        },
      ]),

      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "name email")
        .select("user totalPrice orderStatus paymentStatus createdAt"),
    ]);

    const totalSales = salesResult[0]?.totalSales || 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalProducts,
        totalOrders,
        totalSales,
      },
      recentOrders,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
    });
  }
};

module.exports = {
  getDashboardStats,
};
