import axios from "axios";

// Base API instance for report-related calls
const reportApi = axios.create({
  // baseURL: "http://localhost:8080/api/reports/",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/reports/",
});

// Attach JWT token to every request
reportApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * ✅ Get Purchase Lead Time Report
 * params = {
 *   supplierId?: number,
 *   filterType?: "MONTH" | "QUARTER" | "FY" | "RANGE",
 *   month?: number,
 *   quarter?: number,
 *   year?: number,
 *   startDate?: string (YYYY-MM-DD),
 *   endDate?: string (YYYY-MM-DD)
 * }
 */
export const getPurchaseLeadTime = (params) =>
  reportApi.get("purchase-lead-time", { params });

export const getSalesLeadTime = (params) =>
  reportApi.get("sales-lead-time", { params });
