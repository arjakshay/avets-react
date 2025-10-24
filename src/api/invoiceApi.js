import axios from "axios";

const api = axios.create({
  // baseURL: "http://localhost:8080/api/",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/",
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ----- Invoice APIs -----
export const getInvoices = () => api.get("invoices");

export const getInvoiceById = (id) => api.get(`invoices/${id}`);

export const getInvoicesByCustomer = (customerId) => 
  api.get(`invoices/customer/${customerId}`);

export const getInvoicePdf = (id) => 
  api.get(`invoices/${id}/pdf`, { responseType: "blob" });