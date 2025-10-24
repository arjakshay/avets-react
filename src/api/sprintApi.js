// src/api/sprintApi.js
import axios from 'axios';

const sprintApi = axios.create({
  // baseURL: 'http://localhost:8080/avets/sprints',
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/avets/sprints",
});

// Attach JWT token to every request
sprintApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Sprint APIs
export const getSprints = (params) => sprintApi.get('', { params });
export const getSprintById = (id) => sprintApi.get(`/${id}`);
export const createSprint = (data) => sprintApi.post('', data);
export const updateSprint = (id, data) => sprintApi.put(`/${id}`, data);
export const deleteSprint = (id) => sprintApi.delete(`/${id}`);
export const updateSprintStatus = (id, status) => sprintApi.put(`/${id}/status?status=${status}`);
export const getActiveSprint = () => sprintApi.get('/active');
export const getSprintsByStatus = (status) => sprintApi.get(`/status/${status}`);
export const getTasksWithoutSprint = () => sprintApi.get('/without-tasks');
export const getCurrentSprint = () => sprintApi.get('/current');
export const startNextSprint = () => sprintApi.post('/start-next');