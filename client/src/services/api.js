import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/me'),
};

// Complaints API calls
export const complaintsAPI = {
  getAll: (params = {}) => api.get('/complaints', { params }),
  getById: (id) => api.get(`/complaints/${id}`),
  create: (complaintData) => api.post('/complaints', complaintData),
  update: (id, updates) => api.put(`/complaints/${id}`, updates),
  upvote: (id) => api.post(`/complaints/${id}/upvote`),
  delete: (id) => api.delete(`/complaints/${id}`),
};

// Users API calls
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (profileData) => api.put('/users/profile', profileData),
  getComplaints: (params = {}) => api.get('/users/complaints', { params }),
  getNotifications: (params = {}) => api.get('/users/notifications', { params }),
  markNotificationRead: (id) => api.put(`/users/notifications/${id}/read`),
};

// Admin API calls
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params = {}) => api.get('/admin/users', { params }),
  getComplaints: (params = {}) => api.get('/admin/complaints', { params }),
  getDepartments: () => api.get('/admin/departments'),
  assignComplaint: (id, assignment) => api.put(`/admin/complaints/${id}/assign`, assignment),
};

// Backward compatibility with existing mock API calls
export const mockApi = {
  getComplaints: async () => {
    const response = await complaintsAPI.getAll();
    return response.data.data.complaints;
  },
  
  submitComplaint: async (complaint) => {
    const response = await complaintsAPI.create(complaint);
    return response.data.data.complaint;
  }
};

export default api;
