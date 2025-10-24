import axios from 'axios';

// const API_BASE_URL = "http://localhost:8080/avets";
const API_BASE_URL = "https://avets-container-registry-145321618962.asia-south1.run.app/avets";

const enquiryApi = axios.create({
  baseURL: API_BASE_URL,
});

// Attach JWT token to every request
enquiryApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Enquiry APIs - UPDATED: Remove pagination and sorting parameters
export const getEnquiries = (includeDelisted = false) => {
    return enquiryApi.get('/enquiries', {
        params: {
            includeDelisted
            // Removed: page, size, sortBy, sortOrder
        }
    });
};

export const getEnquiryById = (id) => enquiryApi.get(`/enquiries/${id}`);
export const createEnquiry = (data) => enquiryApi.post('/enquiries', data);
export const updateEnquiry = (id, data) => enquiryApi.put(`/enquiries/${id}`, data);
export const deleteEnquiry = (id) => enquiryApi.delete(`/enquiries/${id}`);
export const updateEnquiryStatus = (id, data) => enquiryApi.put(`/enquiries/${id}/status`, null, {
  params: { status: data.status, remarks: data.remarks }
});

// Add these new functions for delist/relist functionality
export const delistEnquiry = (id, remarks = "") => enquiryApi.put(`/enquiries/${id}/delist`, null, {
  params: { remarks }
});

export const relistEnquiry = (id, remarks = "") => enquiryApi.put(`/enquiries/${id}/relist`, null, {
  params: { remarks }
});

// Search APIs - UPDATED: Remove pagination parameters
export const searchEnquiries = (params) => enquiryApi.get('/enquiries', { 
  params: {
    includeDelisted: params.includeDelisted || false
    // Removed pagination parameters
  }
});

// User-specific APIs
export const getEnquiriesCreatedByMe = () => enquiryApi.get('/enquiries/created-by-me');
export const getEnquiriesByStatus = (status) => enquiryApi.get(`/enquiries/status/${status}`);
export const getEnquiriesByCustomer = (customerId) => enquiryApi.get(`/enquiries/customer/${customerId}`);
export const getEnquiriesByEmail = (email) => enquiryApi.get(`/enquiries/email/${email}`);
export const getEnquiryByReference = (reference) => {
  return enquiryApi.get(`/enquiries/reference?ref=${encodeURIComponent(reference)}`);
};