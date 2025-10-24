import axios from "axios";

// Create a separate instance for customer-related API
const customerApi = axios.create({
  // baseURL: "http://localhost:8080/api/customers",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/customers",
});

// Attach JWT token to every request
customerApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Export API methods
export const getCustomers = () => customerApi.get("");
export const getCustomerById = (id) => customerApi.get(`/${id}`);
export const createCustomer = (data) => customerApi.post("", data);
export const updateCustomer = (id, data) => customerApi.put(`/${id}`, data);
export const deleteCustomer = (id) => customerApi.delete(`/${id}`);
export const getNextCustomerId = () => customerApi.get("/next-id");

export const getCustomersWithStats = () => customerApi.get("/with-stats");