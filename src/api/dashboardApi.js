import axios from "axios";

const dashboardApi = axios.create({
  // baseURL: "http://localhost:8080/api/dashboard/",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/dashboard/",
});

// Attach JWT token to every request
dashboardApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Get Sales Dashboard Data
 * @param {string} filter - "MONTH", "QUARTER", or "FY"
 * @param {object} additionalParams - Additional filter parameters
 * @param {string} additionalParams.period - "month", "quarter", or "financialYear"
 * @param {number} additionalParams.month - Month number (1-12)
 * @param {number} additionalParams.quarter - Quarter number (1-4)
 * @param {number} additionalParams.financialYear - Financial year
 */
export const getSalesDashboard = (filter, additionalParams = {}) => {
  const params = new URLSearchParams();
  params.append('filter', filter);
  
  if (additionalParams.period) {
    params.append('period', additionalParams.period);
  }
  if (additionalParams.month) {
    params.append('month', additionalParams.month.toString());
  }
  if (additionalParams.quarter) {
    params.append('quarter', additionalParams.quarter.toString());
  }
  if (additionalParams.financialYear) {
    params.append('financialYear', additionalParams.financialYear.toString());
  }
  
  // Use the dashboardApi instance instead of axios directly
  // This ensures the baseURL and authentication headers are included
  return dashboardApi.get(`sales?${params.toString()}`);
};

// You can also add other dashboard-related API calls here if needed
export default dashboardApi;