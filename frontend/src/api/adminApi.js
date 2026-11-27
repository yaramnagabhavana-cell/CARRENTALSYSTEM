import api from './axios';

export const adminApi = {
  getDashboard: () => api.get('/api/admin/dashboard').then((res) => res.data),
  getStatistics: () => api.get('/api/admin/statistics').then((res) => res.data),
  getCustomers: () => api.get('/api/admin/customers').then((res) => res.data),
  updateCustomerStatus: (id, status) =>
    api.put(`/api/admin/customers/${id}/status`, { status }).then((res) => res.data),
  getCustomerBookings: (customerId) =>
    api.get(`/api/admin/bookings/customer/${customerId}`).then((res) => res.data),
  getAllBookings: () => api.get('/api/admin/bookings').then((res) => res.data),
  getAllVehicles: () => api.get('/api/admin/vehicles').then((res) => res.data),
  getVehicleLifecycle: (vehicleId) =>
    api.get(`/api/admin/vehicle-history/${vehicleId}`).then((res) => res.data),
};
