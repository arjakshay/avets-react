import axios from "axios";

// Create a separate instance for finance-related API
const financeApi = axios.create({
  // baseURL: "http://localhost:8080/api/finance",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/finance",
});

// Attach JWT token to every request
financeApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Bank Management APIs
export const getBanks = () => financeApi.get("/banks");
export const getAllBanks = () => financeApi.get("/banks/all");
export const getBankById = (id) => financeApi.get(`/banks/${id}`);
export const createBank = (data) => financeApi.post("/banks", data);
export const updateBank = (id, data) => financeApi.put(`/banks/${id}`, data);
export const deleteBank = (id) => financeApi.delete(`/banks/${id}`);
export const deactivateBank = (id) => financeApi.put(`/banks/${id}/deactivate`);
export const activateBank = (id) => financeApi.put(`/banks/${id}/activate`);
export const updateBankBalance = (id, newBalance) => 
  financeApi.put(`/banks/${id}/update-balance`, null, {
    params: { newBalance }
  });

// Bank Statement APIs
export const uploadBankStatement = (file, bankId, fromDate, toDate) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("bankId", bankId);
  formData.append("fromDate", fromDate);
  formData.append("toDate", toDate);
  
  return financeApi.post("/bank/upload-statement", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const getStatementUploads = () => financeApi.get("/bank/statement-uploads");
export const getTransactionsByUpload = (uploadId) => financeApi.get(`/bank/transactions/${uploadId}`);

// Transaction Processing APIs - ADD THESE
export const updateTransactionNature = (transactionId, nature, referenceId = null) => 
  financeApi.put(`/transaction/${transactionId}/nature`, null, {
    params: { nature, referenceId }
  });

export const createAccountingEntry = (transactionId, referenceId = null, amount = null) => 
  financeApi.post(`/transaction/${transactionId}/create-entry`, null, {
    params: { referenceId, amount }
  });

export const confirmAccountingEntry = (entryId) => 
  financeApi.put(`/entry/${entryId}/confirm`);

// Transaction Nature APIs
export const getTransactionNatures = () => financeApi.get("/transaction-natures");

// Reference Data APIs
export const getSupplierOpenReceipts = (supplierId) => financeApi.get(`/supplier/${supplierId}/open-receipts`);
export const getSupplierOpenOrders = (supplierId) => financeApi.get(`/supplier/${supplierId}/open-orders`);
export const getSupplierAdvances = (supplierId) => financeApi.get(`/supplier/${supplierId}/advances`);
export const getCustomerOpenInvoices = (customerId) => financeApi.get(`/customer/${customerId}/open-invoices`);
export const getCustomerOpenOrders = (customerId) => financeApi.get(`/customer/${customerId}/open-orders`);
export const getCustomerAdvances = (customerId) => financeApi.get(`/customer/${customerId}/advances`);

// Employee Finance APIs
export const getEmployeeUnpaidSalaries = (employeeId) => financeApi.get(`/employee/${employeeId}/unpaid-salaries`);
export const getEmployeeApprovedAdvances = (employeeId) => financeApi.get(`/employee/${employeeId}/approved-advances`);

// Accounting Entries APIs
export const getAccountingEntries = () => financeApi.get("/entries");
export const getEntriesByTransaction = (transactionId) => financeApi.get(`/entries/transaction/${transactionId}`);

export const updateTransactionReference = (transactionId, referenceId, amount) => 
  financeApi.put(`/transaction/${transactionId}/reference`, null, {
    params: { referenceId, amount }
  });