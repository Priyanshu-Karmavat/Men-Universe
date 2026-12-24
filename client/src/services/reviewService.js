import api from "./api";

// Get reviews for a product
export const getProductReviews = async (productId) => {
  const response = await api.get(`/reviews/${productId}`);
  return response.data;
};

// Submit a product review
export const createReview = async (productId, reviewData) => {
  const response = await api.post(
    `/reviews/${productId}`,
    reviewData
  );

  return response.data;
};