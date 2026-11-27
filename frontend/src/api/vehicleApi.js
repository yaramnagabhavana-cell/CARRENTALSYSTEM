import api from './axios';

export const vehicleApi = {
  getAll: () => api.get('/api/vehicles').then((res) => res.data),
  getById: (id) => api.get(`/api/vehicles/${id}`).then((res) => res.data),
  search: (params) => api.get('/api/vehicles/search', { params }).then((res) => res.data),
  getAvailable: (params) => api.get('/api/vehicles/available', { params }).then((res) => res.data),
  getCategories: () => api.get('/api/categories').then((res) => res.data),
  addCategory: (payload) => api.post('/api/categories', payload).then((res) => res.data),
  deleteCategory: (id) => api.delete(`/api/categories/${id}`).then((res) => res.data),
  addVehicle: (payload) => api.post('/api/vehicles', payload).then((res) => res.data),
  updateVehicle: (id, payload) => api.put(`/api/vehicles/${id}`, payload).then((res) => res.data),
  updateVehicleStatus: (id, status) => api.put(`/api/vehicles/${id}/status`, { status }).then((res) => res.data),
  deleteVehicle: (id) => api.delete(`/api/vehicles/${id}`).then((res) => res.data),
};
