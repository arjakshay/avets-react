import axios from "axios";

// Base API instance for sales-related calls
const salesApi = axios.create({
  // baseURL: "http://localhost:8080/api/",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/",
});

// Attach JWT token to every request
salesApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ----- Sales Order APIs -----
export const getSalesOrders = () => salesApi.get("sales-orders");

export const getSalesOrderById = (id) => salesApi.get(`sales-orders/${id}`);

export const createSalesOrder = (data) => salesApi.post("sales-orders", data);

export const updateSalesOrder = (id, data) => salesApi.put(`sales-orders/${id}`, data);

export const confirmSalesOrder = (id) => salesApi.put(`sales-orders/${id}/confirm`);

export const cancelSalesOrder = (id) => salesApi.put(`sales-orders/${id}/cancel`);

export const getSalesOrdersByCustomer = (customerId) =>
  salesApi.get(`sales-orders/confirmed?customerId=${customerId}`);

