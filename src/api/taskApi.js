import axios from 'axios';

const taskApi = axios.create({
  // baseURL: 'http://localhost:8080/avets/tasks',
  baseURL: "https://avets-container-registry-145321618962.asia-south1.run.app/avets/tasks",
});

// Attach JWT token to every request
taskApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Task APIs
export const getTasks = (params) => taskApi.get('', { params });
export const getTaskById = (id) => taskApi.get(`/${id}`);
export const createTask = (data) => taskApi.post('', data);
export const updateTask = (id, data) => taskApi.put(`/${id}`, data);
export const deleteTask = (id) => taskApi.delete(`/${id}`);
export const updateTaskStatus = (id, data) => taskApi.put(`/${id}/status`, data);

// Comments APIs
export const getTaskComments = (id) => taskApi.get(`/${id}/comments`);
export const addTaskComment = (id, data) => taskApi.post(`/${id}/comments`, data);

// History APIs
export const getTaskHistory = (id) => taskApi.get(`/${id}/history`);

// User-specific APIs
export const getTasksAssignedToMe = () => taskApi.get('/assigned-to-me');
export const getTasksCreatedByMe = () => taskApi.get('/created-by-me');
export const getTasksAssignedToMeByStatus = (status) => taskApi.get(`/assigned-to-me/status/${status}`);
export const getTasksByStatus = (status) => taskApi.get(`/status/${status}`);