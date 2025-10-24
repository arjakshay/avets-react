// src/api/supplierApi.js
import axios from "axios";

// Create an Axios instance
const supplierApi = axios.create({
  // baseURL: "http://localhost:8080/api/suppliers",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/suppliers",
});

// Add a request interceptor to include the JWT token
supplierApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Export supplier API methods
export const getSuppliers = () => supplierApi.get("");
export const getSupplierById = (id) => supplierApi.get(`/${id}`);
export const createSupplier = (data) => supplierApi.post("", data);
export const updateSupplier = (id, data) => supplierApi.put(`/${id}`, data);
export const deleteSupplier = (id) => supplierApi.delete(`/${id}`);
export const getNextSupplierId = () => supplierApi.get("/next-id");

export const searchSuppliers = async (query) => {
  const res = await getSuppliers();
  return res.filter((s) =>
    s.name.toLowerCase().includes(query.toLowerCase()) ||
    String(s.id).includes(query)
  );
};
