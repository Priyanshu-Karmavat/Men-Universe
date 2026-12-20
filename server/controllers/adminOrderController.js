const Order = require("../models/Order");

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Admin
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.product", "name images")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get admin orders error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};



// @desc    Update order status
// @route   PUT /api/admin/orders/:id/status
// @access  Admin
// @desc Update order status
// @route PUT /api/admin/orders/:id/status
// @access Admin
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedTransitions = {
      Placed: ["Processing"],
      Processing: ["Shipped"],
      Shipped: ["Delivered"],
      Delivered: [],
      Cancelled: [],
    };

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Please provide an order status.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const currentStatus = order.orderStatus;

    if (!allowedTransitions[currentStatus]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order status from ${currentStatus} to ${status}.`,
      });
    }

    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: order._id,
        orderStatus: currentStatus,
      },
      {
        $set: { orderStatus: status },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedOrder) {
      return res.status(409).json({
        success: false,
        message: "Order was updated by another request. Please refresh.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Update admin order status error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update order status.",
    });
  }
};


// @desc Get single order details for admin
// @route GET /api/admin/orders/:id
// @access Admin
exports.getAdminOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("items.product", "name images category");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get admin order details error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch order details.",
    });
  }
};