import api from "./api";

// GET all products (including inactive)
export const getAdminProducts = async () => {
  const response = await api.get("/admin/products");
  return response.data;
};

// CREATE product
export const createProduct = async (productData) => {
  const response = await api.post("/admin/products", productData);
  return response.data;
};

// UPDATE product
export const updateProduct = async (id, productData) => {
  const response = await api.put(
    `/admin/products/${id}`,
    productData
  );
  return response.data;
};

// DELETE product
export const deleteProduct = async (id) => {
  const response = await api.delete(`/admin/products/${id}`);
  return response.data;
};