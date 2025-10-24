import axios from "axios";

// Create axios instance with base configuration
const api = axios.create({
  // baseURL: "http://localhost:8080/avets/auth",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/avets/auth",
});

// Request interceptor to attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear all auth data
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("userMenu");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// API methods
export const authAPI = {
  login: (userId, password) => api.post("/login", { userId, password }),
  
  getUserInfo: (userId) => api.get(`/user-info/${userId}`),
  
  getUserMenu: (userId) => api.get(`/user-menu/${userId}`),
  
  // Add other API methods as needed
};

export default api;