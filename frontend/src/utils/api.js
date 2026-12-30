import axios from 'axios';

const API = axios.create({
  baseURL: 'http://192.168.111.1:5000/api'
});

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('resqnet_user') || '{}');
  if (user.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  me: () => API.get('/auth/me')
};

export const taskAPI = {
  getAll: () => API.get('/tasks'),
  create: (data) => API.post('/tasks', data),
  assign: (id, volunteerId) => API.put(`/tasks/${id}/assign`, { volunteerId }),
  updateStatus: (id, status) => API.put(`/tasks/${id}/status`, { status }),
  delete: (id) => API.delete(`/tasks/${id}`)
};

export const sosAPI = {
  send: (data) => API.post('/sos', data),
  getAll: () => API.get('/sos'),
  respond: (id) => API.put(`/sos/${id}/respond`),
  resolve: (id) => API.put(`/sos/${id}/resolve`)
};

export const userAPI = {
  getVolunteers: () => API.get('/users/volunteers'),
  updateLocation: (lat, lng) => API.put('/users/location', { lat, lng }),
  updateStatus: (status) => API.put('/users/status', { status })
};

export const resourceAPI = {
  getAll: () => API.get('/resources'),
  create: (data) => API.post('/resources', data),
  update: (id, data) => API.put(`/resources/${id}`, data)
};

export const resourceRequestAPI = {
  create: (data) => API.post('/resources/request', data),
  getAll: () => API.get('/resources/requests'),
  approve: (id) => API.put(`/resources/requests/${id}/approve`),
  reject: (id) => API.put(`/resources/requests/${id}/reject`)
};

export const reportAPI = {
  submit: (formData) => API.post('/reports', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: (page = 1, limit = 20) => API.get(`/reports?page=${page}&limit=${limit}`)
};

export default API;
