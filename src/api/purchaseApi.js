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

// ----- Purchase Order APIs -----
export const getPurchaseOrders = () => purchaseApi.get("purchase-orders");
export const getPurchaseOrderById = (id) => purchaseApi.get(`purchase-orders/${id}`);
export const createPurchaseOrder = (data) => purchaseApi.post("purchase-orders", data);
export const updatePurchaseOrder = (id, data) => purchaseApi.put(`purchase-orders/${id}`, data);
export const cancelPurchaseOrder = (id) => purchaseApi.put(`purchase-orders/${id}/cancel`);
export const confirmPurchaseOrder = (id) => purchaseApi.put(`purchase-orders/${id}/confirm`);
export const getConfirmedPurchaseOrders = () => purchaseApi.get("purchase-orders/confirmed");
export const getNextPoNumber = () => purchaseApi.get("purchase-orders/next-number");


// ✅ NEW: Get confirmed POs by supplier ID
export const getConfirmedPurchaseOrdersBySupplier = (supplierId) =>
  purchaseApi.get(`purchase-orders/confirmed?supplierId=${supplierId}`);

// ----- Purchase Receipt APIs -----
export const getPurchaseReceipts = () => purchaseApi.get("/receipts");
export const getPurchaseReceiptById = (id) => purchaseApi.get(`/receipts/${id}`);
export const createPurchaseReceipt = (data) => purchaseApi.post("/receipts", data);
export const updatePurchaseReceipt = (id, data) => purchaseApi.put(`/receipts/${id}`, data);
export const confirmPurchaseReceipt = id => purchaseApi.put(`receipts/${id}/confirm`);
export const cancelPurchaseReceipt = id => purchaseApi.put(`receipts/${id}/cancel`);
export const getReceivablePurchaseOrdersBySupplier = (supplierId) =>
  purchaseApi.get(`purchase-orders/receivable?supplierId=${supplierId}`);
