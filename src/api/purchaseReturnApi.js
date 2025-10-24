import axios from "axios";

// Base API instance for purchase-related calls
const purchaseApi = axios.create({
  // baseURL: "http://localhost:8080/api/",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/",
});

// Attach JWT token to every request
purchaseApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ----- Purchase Return APIs -----
export const getPurchaseReturns = () => purchaseApi.get("purchase-returns");
export const getPurchaseReturnById = (id) => purchaseApi.get(`purchase-returns/${id}`);
export const createPurchaseReturn = (data) => purchaseApi.post("purchase-returns", data);
export const updatePurchaseReturn = (id, data) => purchaseApi.put(`purchase-returns/${id}`, data);
export const confirmPurchaseReturn = (id) => purchaseApi.put(`purchase-returns/${id}/confirm`);
export const cancelPurchaseReturn = (id) => purchaseApi.put(`purchase-returns/${id}/cancel`);
export const getNextReturnNumber = () => purchaseApi.get("purchase-returns/next-number");
export const getReturnsByOrderId = (orderId) => purchaseApi.get(`purchase-returns/order/${orderId}`);
export const getReturnsByReceiptId = (receiptId) => purchaseApi.get(`purchase-returns/receipt/${receiptId}`);
