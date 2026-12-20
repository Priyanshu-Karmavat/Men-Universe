import api from "./api";

// Get customers with search and pagination
export const getAllCustomers = async (
  search = "",
  page = 1,
  limit = 10
) => {
  const response = await api.get("/admin/users", {
    params: {
      search,
      page,
      limit,
    },
  });

  return response.data;
};