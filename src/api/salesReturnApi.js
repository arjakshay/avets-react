import axios from "axios";

// Base API instance for sales return-related calls
const salesReturnApi = axios.create({
  // baseURL: "http://localhost:8080/api/",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/", // Uncomment and update for production
});

// Attach JWT token to every request
salesReturnApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ----- Sales Return APIs -----
export const getSalesReturns = () => salesReturnApi.get("sales-returns");
export const getSalesReturnById = (id) => salesReturnApi.get(`sales-returns/${id}`);
export const createSalesReturn = (data) => salesReturnApi.post("sales-returns", data);
export const getSalesReturnsByOrderId = (orderId) => salesReturnApi.get(`sales-returns/order/${orderId}`);
export const getSalesReturnsByInvoiceId = (invoiceId) => salesReturnApi.get(`sales-returns/invoice/${invoiceId}`);
export const updateSalesReturnStatus = (id, status) => salesReturnApi.patch(`sales-returns/${id}/status/${status}`);
export const getNextReturnNumber = () => salesReturnApi.get("sales-returns/next-number");

export default salesReturnApi;