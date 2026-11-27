import api from './axios';

export const notificationApi = {
  getAll: () => api.get('/api/notifications').then((res) => res.data),
  getUnreadCount: () => api.get('/api/notifications/unread-count').then((res) => res.data),
  markAsRead: (id) => api.put(`/api/notifications/${id}/read`).then((res) => res.data),
  markAllAsRead: () => api.put('/api/notifications/read-all').then((res) => res.data),
};
