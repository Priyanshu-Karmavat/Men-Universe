import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/admin-product-form.css";

import { FiUploadCloud, FiX } from "react-icons/fi";
import { uploadProductImages } from "../services/uploadService";
import { createProduct } from "../services/adminProductService";
import { getAdminProducts } from "../services/adminProductService";
import { updateProduct } from "../services/adminProductService";

function AdminProductForm() {
  const [formData, setFormData] = useState({
    name: "",
    category: "Shirts",
    description: "",
    price: "",
    originalPrice: "",
    stock: "",
    sizes: "",
    colors: "",
    details: "",
    featured: false,
    active: true,
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);

    if (files.length + selectedFiles.length + uploadedImages.length > 6) {
      alert("A maximum of 6 product images is allowed.");
      e.target.value = "";
      return;
    }

    const validFiles = files.filter((file) =>
      ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
        file.type
      )
    );

    if (validFiles.length !== files.length) {
      alert("Only JPG, PNG, WEBP and AVIF images are allowed.");
    }

    if (validFiles.some((file) => file.size > 5 * 1024 * 1024)) {
      alert("Each image must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFiles((prev) => [...prev, ...validFiles]);

    setImagePreviews((prev) => [
      ...prev,
      ...validFiles.map((file) => URL.createObjectURL(file)),
    ]);

    e.target.value = "";
  };

  const removeSelectedImage = (index) => {
    URL.revokeObjectURL(imagePreviews[index]);

    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim() || !formData.description.trim()) {
      setError("Please enter the product name and description.");
      return;
    }

    if (!formData.price || Number(formData.price) <= 0) {
      setError("Please enter a valid product price.");
      return;
    }

    if (formData.stock === "" || Number(formData.stock) < 0) {
      setError("Please enter a valid stock quantity.");
      return;
    }

    if (uploadedImages.length + selectedFiles.length === 0) {
      setError("Please upload at least one product image.");
      return;
    }

    try {
      setSaving(true);

      let newImageUrls = [];

      // Upload only newly selected images
      if (selectedFiles.length > 0) {
        setUploading(true);

        const uploadResponse = await uploadProductImages(selectedFiles);

        newImageUrls = uploadResponse.images.map((image) => image.url);

        setUploading(false);
      }

      // Preserve existing images and append new images
      const imageUrls = [...uploadedImages, ...newImageUrls];

      const productData = {
        name: formData.name.trim(),
        category: formData.category,
        description: formData.description.trim(),
        price: Number(formData.price),
        originalPrice: formData.originalPrice
          ? Number(formData.originalPrice)
          : null,
        stock: Number(formData.stock),

        sizes: formData.sizes
          .split(",")
          .map((size) => size.trim())
          .filter(Boolean),

        colors: formData.colors
          .split(",")
          .map((color) => ({
            name: color.trim(),
            value: color.trim().toLowerCase(),
          }))
          .filter((color) => color.name),

        details: formData.details
          .split("\n")
          .map((detail) => detail.trim())
          .filter(Boolean),

        images: imageUrls,
        featured: formData.featured,
        active: formData.active,
      };

      if (isEditMode) {
        await updateProduct(id, productData);
        alert("Product updated successfully!");
      } else {
        await createProduct(productData);
        alert("Product created successfully!");
      }

      navigate("/admin/products");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save product. Please try again."
      );
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  useEffect(() => {
    if (!isEditMode) return;

    const loadProduct = async () => {
      try {
        setSaving(true);
        setError("");

        const response = await getAdminProducts();

        const product = response.products?.find(
          (item) => String(item._id) === String(id)
        );

        if (!product) {
          setError("Product not found.");
          return;
        }

        setFormData({
          name: product.name || "",
          category: product.category || "Shirts",
          description: product.description || "",
          price: product.price ?? "",
          originalPrice: product.originalPrice ?? "",
          stock: product.stock ?? "",
          sizes: (product.sizes || []).join(", "),
          colors: (product.colors || [])
            .map((color) => color.name)
            .join(", "),
          details: (product.details || []).join("\n"),
          featured: Boolean(product.featured),
          active: product.active !== false,
        });

        setUploadedImages(product.images || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load product details."
        );
      } finally {
        setSaving(false);
      }
    };

    loadProduct();
  }, [id, isEditMode]);

  return (
    <>
      <Navbar />

      <main className="admin-product-form-page">
        <div className="admin-product-form-container">

          <Link to="/admin/products" className="admin-back-link">
            <FiArrowLeft />
            Back to Products
          </Link>

          <div className="admin-product-form-heading">
            <span>MENUNIVERSE ADMIN</span>
            <h1>{isEditMode ? "Edit Product" : "Add New Product"}</h1>
            <p>Build your next collection.</p>
          </div>

          <form className="admin-product-form" onSubmit={handleSubmit}>

            <div className="admin-form-section">
              <h2>Basic Information</h2>

              <label>Product Name</label>
              <input
                type="text"
                placeholder="Enter product name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
              />

              <label>Category</label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value,
                  })
                }
              >
                <option value="Shirts">Shirts</option>
                <option value="T-Shirts">T-Shirts</option>
                <option value="Trousers">Trousers</option>
                <option value="Jackets">Jackets</option>
              </select>

              <label>Description</label>
              <textarea
                rows="5"
                placeholder="Describe your product..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    description: e.target.value,
                  })
                }
              />
            </div>

            <div className="admin-form-section">
              <h2>Pricing & Inventory</h2>

              <label>Price (₹)</label>
              <input
                type="number"
                min="0"
                placeholder="Enter selling price"
                value={formData.price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    price: e.target.value,
                  })
                }
              />

              <label>Original Price (₹)</label>
              <input
                type="number"
                min="0"
                placeholder="Enter original price"
                value={formData.originalPrice}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    originalPrice: e.target.value,
                  })
                }
              />

              <label>Stock Quantity</label>
              <input
                type="number"
                min="0"
                placeholder="Enter available stock"
                value={formData.stock}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    stock: e.target.value,
                  })
                }
              />
            </div>

            <div className="admin-form-section">
              <h2>Product Options</h2>

              <label>Sizes</label>
              <input
                type="text"
                placeholder="S, M, L, XL, XXL"
                value={formData.sizes}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    sizes: e.target.value,
                  })
                }
              />

              <label>Colors</label>
              <input
                type="text"
                placeholder="Black, White, Navy"
                value={formData.colors}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    colors: e.target.value,
                  })
                }
              />

              <label>Product Details</label>
              <textarea
                rows="4"
                placeholder="Premium fabric, relaxed fit, etc."
                value={formData.details}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    details: e.target.value,
                  })
                }
              />
            </div>

            <div className="admin-form-section">
              <h2>Product Images</h2>

              <label className="admin-image-upload">
                <FiUploadCloud size={28} />

                <strong>Upload Product Images</strong>

                <span>
                  JPG, PNG, WEBP or AVIF · Maximum 5 MB each · Up to 6 images
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  onChange={handleImageChange}
                  hidden
                />
              </label>

              {(uploadedImages.length > 0 || imagePreviews.length > 0) && (
                <div className="admin-image-preview-grid">

                  {uploadedImages.map((image, index) => (
                    <div className="admin-image-preview" key={`existing-${index}`}>
                      <img
                        src={image}
                        alt={`Existing product ${index + 1}`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setUploadedImages((prev) =>
                            prev.filter((_, i) => i !== index)
                          )
                        }
                        aria-label="Remove existing image"
                      >
                        <FiX />
                      </button>
                    </div>
                  ))}

                  {imagePreviews.map((image, index) => (
                    <div className="admin-image-preview" key={image}>
                      <img
                        src={image}
                        alt={`New product preview ${index + 1}`}
                      />

                      <button
                        type="button"
                        onClick={() => removeSelectedImage(index)}
                        aria-label="Remove selected image"
                      >
                        <FiX />
                      </button>
                    </div>
                  ))}

                </div>
              )}
            </div>

            <div className="admin-form-section">
              <h2>Product Settings</h2>

              <label className="admin-form-checkbox">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      featured: e.target.checked,
                    })
                  }
                />
                Featured Product
              </label>

              <label className="admin-form-checkbox">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      active: e.target.checked,
                    })
                  }
                />
                Active Product
              </label>
            </div>

            {error && (
              <p className="admin-form-error">{error}</p>
            )}

            <button
              type="submit"
              className="admin-product-submit"
              disabled={saving}
            >
              {uploading
                ? "Uploading Images..."
                : saving
                  ? "Saving Product..."
                  : isEditMode
                    ? "Update Product"
                    : "Save Product"}
            </button>

          </form>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default AdminProductForm;