
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Product = require("../models/Product");

const products = [
  {
    name: "Oxford Classic Shirt",
    category: "Shirts",
    price: 1899,
    originalPrice: 2299,
    description: "A refined Oxford shirt designed for effortless everyday style.",
    details: ["Premium cotton fabric", "Button-down collar", "Regular fit"],
    images: [
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=1000",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "White", value: "#F5F5F0" },
      { name: "Blue", value: "#526A91" },
    ],
    stock: 25,
    badge: "BESTSELLER",
    featured: true,
    active: true,
  },
  {
    name: "Essential Black T-Shirt",
    category: "T-Shirts",
    price: 999,
    originalPrice: null,
    description: "A minimalist everyday T-shirt with a premium feel.",
    details: ["Soft cotton fabric", "Crew neckline", "Relaxed fit"],
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1000",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Black", value: "#171717" },
      { name: "White", value: "#F5F5F5" },
    ],
    stock: 40,
    badge: "ESSENTIAL",
    featured: true,
    active: true,
  },
  {
    name: "Premium Linen Shirt",
    category: "Shirts",
    price: 2199,
    originalPrice: 2599,
    description: "A breathable linen shirt for elevated warm-weather dressing.",
    details: ["Linen blend", "Lightweight construction", "Button front"],
    images: [
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=1000",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Beige", value: "#C8B99A" },
      { name: "White", value: "#F5F5F0" },
    ],
    stock: 18,
    badge: "NEW",
    featured: true,
    active: true,
  },
  {
    name: "Tailored Slim Trousers",
    category: "Trousers",
    price: 2499,
    originalPrice: null,
    description: "Modern tailored trousers that transition easily from work to evening.",
    details: ["Structured fabric", "Slim fit", "Zip fly closure"],
    images: [
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=1000",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Charcoal", value: "#454545" },
      { name: "Black", value: "#171717" },
    ],
    stock: 20,
    badge: "",
    featured: true,
    active: true,
  },
  {
    name: "Urban Denim Jacket",
    category: "Jackets",
    price: 3299,
    originalPrice: 3799,
    description: "A timeless denim layer with a contemporary silhouette.",
    details: ["Durable denim", "Front button closure", "Classic collar"],
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=1000",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Blue", value: "#526A91" },
      { name: "Black", value: "#171717" },
    ],
    stock: 12,
    badge: "LIMITED",
    featured: true,
    active: true,
  },
  {
    name: "Minimal Everyday Tee",
    category: "T-Shirts",
    price: 899,
    originalPrice: null,
    description: "A versatile T-shirt made for simple, understated outfits.",
    details: ["Cotton blend", "Classic crew neck", "Regular fit"],
    images: [
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=1000",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Grey", value: "#888888" },
      { name: "White", value: "#F5F5F5" },
    ],
    stock: 35,
    badge: "",
    featured: false,
    active: true,
  },
  {
    name: "Relaxed Fit Chinos",
    category: "Trousers",
    price: 1999,
    originalPrice: 2399,
    description: "Comfortable chinos with a clean, relaxed silhouette.",
    details: ["Cotton stretch fabric", "Relaxed fit", "Side pockets"],
    images: [
      "https://images.unsplash.com/photo-1517438476312-10d79c077509?w=1000",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Khaki", value: "#B5A27C" },
      { name: "Black", value: "#171717" },
    ],
    stock: 22,
    badge: "POPULAR",
    featured: false,
    active: true,
  },
  {
    name: "Modern Bomber Jacket",
    category: "Jackets",
    price: 3999,
    originalPrice: 4499,
    description: "A contemporary bomber jacket for effortless layering.",
    details: ["Lightweight outer shell", "Ribbed cuffs", "Zip front"],
    images: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=1000",
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Black", value: "#171717" },
      { name: "Olive", value: "#626B45" },
    ],
    stock: 10,
    badge: "NEW",
    featured: false,
    active: true,
  },
];

const seedProducts = async () => {
  try {
    await connectDB();

    for (const product of products) {
      await Product.updateOne(
        { name: product.name },
        { $set: product },
        { upsert: true, runValidators: true }
      );
    }

    console.log(`Successfully seeded ${products.length} MenUniverse products.`);
  } catch (error) {
    console.error("Product seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

seedProducts();
