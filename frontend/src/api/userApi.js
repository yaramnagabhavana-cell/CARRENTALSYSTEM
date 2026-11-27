import api from './axios';

export const userApi = {
  getProfile: () => api.get('/api/users/profile').then((res) => res.data),
  updateProfile: (payload) => api.put('/api/users/profile', payload).then((res) => res.data),
  getAllUsers: () => api.get('/api/users').then((res) => res.data),
  getUserById: (id) => api.get(`/api/users/${id}`).then((res) => res.data),
};
