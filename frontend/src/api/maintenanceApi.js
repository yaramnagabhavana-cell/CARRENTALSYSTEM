import api from './axios';

export const maintenanceApi = {
  getAll: () => api.get('/api/maintenance').then((res) => res.data),
  getById: (id) => api.get(`/api/maintenance/${id}`).then((res) => res.data),
  getByVehicle: (vehicleId) => api.get(`/api/maintenance/vehicle/${vehicleId}`).then((res) => res.data),
  add: (payload) => api.post('/api/maintenance', payload).then((res) => res.data),
  update: (id, payload) => api.put(`/api/maintenance/${id}`, payload).then((res) => res.data),
  getLifecycle: (vehicleId) => api.get(`/api/maintenance/lifecycle/${vehicleId}`).then((res) => res.data),
};
