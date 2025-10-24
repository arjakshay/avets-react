import axios from "axios";

// Base URL for Contact APIs (adjust if needed)
const contactApi = axios.create({
  // baseURL: "http://localhost:8080/api/contacts",
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/api/contacts",
});

// Attach JWT token from localStorage to every request
contactApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Export contact API methods
export const getContacts = () => contactApi.get("");
export const getContactById = (id) => contactApi.get(`/${id}`);
export const createContact = (data) => contactApi.post("", data);
export const updateContact = (id, data) => contactApi.put(`/${id}`, data);
export const deleteContact = (id) => contactApi.delete(`/${id}`);
