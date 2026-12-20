import api from "./api";

// Get all customer orders
export const getAllOrders = async () => {
  const response = await api.get("/admin/orders");
  return response.data;
};

// Update order status
export const updateOrderStatus = async (orderId, status) => {
  const response = await api.put(
    `/admin/orders/${orderId}/status`,
    { status }
  );

  return response.data;
};


export const getAdminOrderById = async (orderId) => {
  const response = await api.get(`/admin/orders/${orderId}`);
  return response.data;
};