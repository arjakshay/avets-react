import axios from "axios";

// Base API instance for dispatch-related calls
const dispatchApi = axios.create({
  // baseURL: "http://localhost:8080/api/",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/",
});

// Attach JWT token to every request
dispatchApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ----- Dispatch APIs -----

// Get all dispatches
export const getDispatches = () => dispatchApi.get("dispatches");

// Get dispatch by ID
export const getDispatchById = (id) => dispatchApi.get(`dispatches/${id}`);

// Create a new dispatch
export const createDispatch = (data) => dispatchApi.post("dispatches", data);

// Update an existing dispatch
export const updateDispatch = (id, data) => dispatchApi.put(`dispatches/${id}`, data);

// Confirm a dispatch
export const confirmDispatch = (id) => dispatchApi.put(`dispatches/${id}/confirm`);

// Cancel a dispatch
export const cancelDispatch = (id) => dispatchApi.put(`dispatches/${id}/cancel`);
