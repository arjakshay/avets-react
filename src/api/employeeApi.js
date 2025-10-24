import axios from "axios";

// Create a separate instance for employee-related API
const employeeApi = axios.create({
  // baseURL: "http://localhost:8080/api/employees",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/employees",
});

// Attach JWT token to every request
employeeApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Export API methods
export const getEmployees = () => employeeApi.get("");
export const getEmployeeById = (id) => employeeApi.get(`/${id}`);
export const getEmployeeByCode = (code) => employeeApi.get(`/code/${code}`);
export const createEmployee = (data) => employeeApi.post("", data);
export const updateEmployee = (id, data) => employeeApi.put(`/${id}`, data);
export const deactivateEmployee = (id) => employeeApi.delete(`/${id}`);

// Advance Request APIs
export const getEmployeeAdvanceRequests = (employeeId) => 
  employeeApi.get(`/${employeeId}/advance-requests`);
export const createAdvanceRequest = (data) => 
  employeeApi.post("/advance-requests", data);
export const approveAdvanceRequest = (id, approvedAmount, repaymentMonths, approvedBy) => 
  employeeApi.put(`/advance-requests/${id}/approve`, null, {
    params: { approvedAmount, repaymentMonths, approvedBy }
  });

// Salary APIs
export const getEmployeeSalaries = (employeeId) => 
  employeeApi.get(`/${employeeId}/salaries`);
export const getEmployeeSalaryByMonth = (employeeId, yearMonth) => 
  employeeApi.get(`/${employeeId}/salaries/${yearMonth}`);
export const createSalary = (data) => employeeApi.post("/salaries", data);
export const processSalaryPayment = (id, amount, bankTransactionId) => 
  employeeApi.put(`/salaries/${id}/process-payment`, null, {
    params: { amount, bankTransactionId }
  });

export const getSalaryByMonth = getEmployeeSalaryByMonth;
export const getAllSalaries = () => employeeApi.get("/salaries");