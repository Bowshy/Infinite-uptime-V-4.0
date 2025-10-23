import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Customers API
export const customersAPI = {
  getAll: () => api.get('/customers'),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

// Sales Orders API
export const salesOrdersAPI = {
  getAll: (params) => api.get('/sales-orders', { params }),
  getById: (id) => api.get(`/sales-orders/${id}`),
  create: (data) => api.post('/sales-orders', data),
  update: (id, data) => api.put(`/sales-orders/${id}`, data),
};

// UADs API
export const uadsAPI = {
  getAll: (params) => api.get('/uads', { params }),
  getById: (id) => api.get(`/uads/${id}`),
  create: (data) => api.post('/uads', data),
  update: (id, data) => api.put(`/uads/${id}`, data),
  delete: (id) => api.delete(`/uads/${id}`),
};

// Billing Cycles API
export const cyclesAPI = {
  getAll: (params) => api.get('/cycles', { params }),
  getByUAD: (uadId) => api.get(`/cycles/uad/${uadId}`),
  generate: (data) => api.post('/cycles/generate', data),
  updateStatus: (id, status) => api.put(`/cycles/${id}/status`, { status }),
};

// Invoices API
export const invoicesAPI = {
  getAll: (params) => api.get('/invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  generate: (params) => api.post('/invoices/generate', {}, { params }),
  updateStatus: (id, data) => api.put(`/invoices/${id}/status`, data),
};

// Churn API
export const churnAPI = {
  process: (data) => api.post('/churn/process', data),
  simulate: (uadId, churnDate) => api.get(`/churn/simulate/${uadId}`, { 
    params: { churn_date: churnDate } 
  }),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;


