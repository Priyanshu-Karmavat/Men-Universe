
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      paymentMethod,
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (!shippingAddress || typeof shippingAddress !== "object") {
      return res.status(400).json({
        success: false,
        message: "Shipping address is required.",
      });
    }

    const requiredAddressFields = [
      "fullName",
      "phone",
      "address",
      "city",
      "state",
      "postalCode",
      "country",
    ];

    const missingAddressField = requiredAddressFields.some(
      (field) =>
        typeof shippingAddress[field] !== "string" ||
        !shippingAddress[field].trim()
    );

    if (missingAddressField) {
      return res.status(400).json({
        success: false,
        message: "Please provide all shipping address details.",
      });
    }

    if (!["COD", "Online"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid payment method.",
      });
    }

    const orderItems = [];
    let itemsPrice = 0;

    for (const item of items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.product) ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1 ||
        !item.size ||
        !item.color
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid order item details.",
        });
      }

      const product = await Product.findOne({
        _id: item.product,
        active: true,
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "A product in your cart is no longer available.",
        });
      }

      const quantity = Number(item.quantity);

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.name} does not have enough stock.`,
        });
      }

      if (!product.sizes.includes(item.size)) {
        return res.status(400).json({
          success: false,
          message: `Invalid size selected for ${product.name}.`,
        });
      }

      const availableColor = product.colors.some(
        (color) => color.name === item.color
      );

      if (!availableColor) {
        return res.status(400).json({
          success: false,
          message: `Invalid color selected for ${product.name}.`,
        });
      }

      const price = Number(product.price);

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price,
        size: item.size,
        color: item.color,
        quantity,
      });

      itemsPrice += price * quantity;
    }

    // Shipping is free for orders of ₹2,000 or more.
    const shippingPrice = itemsPrice >= 2000 ? 0 : 99;
    const totalPrice = itemsPrice + shippingPrice;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice,
    });

    // Reduce inventory after successful order creation.
    for (const item of orderItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          active: true,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity },
        },
        { returnDocument: 'after' }
      );

      if (!updatedProduct) {
        // Remove the order and restore stock already deducted.
        for (const deductedItem of orderItems) {
          if (deductedItem.product.equals(item.product)) break;

          await Product.updateOne(
            { _id: deductedItem.product },
            { $inc: { stock: deductedItem.quantity } }
          );
        }

        await Order.findByIdAndDelete(order._id);

        return res.status(409).json({
          success: false,
          message: "Stock changed while placing your order. Please try again.",
        });
      }
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to place your order.",
    });
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("items.product", "name images");

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};

// @desc    Get a single user's order
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("items.product", "name images");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details.",
    });
  }
};


// @desc    Cancel an order and restore product stock
// @route   PUT /api/orders/:id/cancel
// @access  Private

const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    // Atomically change status only if the order is eligible.
    const order = await Order.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
        orderStatus: { $in: ["Placed", "Processing"] },
      },
      {
        $set: { orderStatus: "Cancelled" },
      },
      { new: true }
    );

    if (!order) {
      const existingOrder = await Order.findOne({
        _id: id,
        user: req.user._id,
      });

      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      return res.status(400).json({
        success: false,
        message: `This order cannot be cancelled because it is ${existingOrder.orderStatus.toLowerCase()}.`,
      });
    }

    // Restore stock after successful cancellation.
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }

    return res.status(200).json({
      success: true,
      message: "Your order has been cancelled successfully.",
      order,
    });
  } catch (error) {
    console.error("Cancel order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel your order.",
    });
  }
};



module.exports = {
  cancelOrder,
  createOrder,
  getMyOrders,
  getOrderById,
};
