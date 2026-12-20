
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 150,
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Shirts",
        "T-Shirts",
        "Trousers",
        "Jackets",
      ],
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },

    originalPrice: {
      type: Number,
      min: 0,
      default: null,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
    },

    details: {
      type: [String],
      default: [],
    },

    images: {
      type: [String],
      validate: {
        validator: (images) => images.length > 0,
        message: "At least one product image is required",
      },
    },

    sizes: {
      type: [String],
      default: ["S", "M", "L", "XL"],
    },

    colors: [
      {
        name: {
          type: String,
          required: true,
        },
        value: {
          type: String,
          required: true,
        },
      },
    ],

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    badge: {
      type: String,
      default: "",
    },

    featured: {
      type: Boolean,
      default: false,
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Product", productSchema);
