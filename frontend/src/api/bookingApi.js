import api from './axios';

export const bookingApi = {
  create: (payload) => api.post('/api/bookings', payload).then((res) => res.data),
  getMyBookings: () => api.get('/api/bookings/my-bookings').then((res) => res.data),
  getCustomerDashboard: () => api.get('/api/bookings/customer-dashboard').then((res) => res.data),
  getById: (id) => api.get(`/api/bookings/${id}`).then((res) => res.data),
  checkAvailability: (vehicleId, pickupDateTime, returnDateTime) =>
    api
      .get('/api/bookings/check-availability', {
        params: { vehicleId, pickupDateTime, returnDateTime },
      })
      .then((res) => res.data),
  cancel: (id) => api.put(`/api/bookings/${id}/cancel`).then((res) => res.data),
  updateStatus: (id, payload) => api.put(`/api/bookings/${id}/status`, payload).then((res) => res.data),
  getByVehicle: (vehicleId) => api.get(`/api/bookings/vehicle/${vehicleId}`).then((res) => res.data),
};
