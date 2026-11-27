import api from './axios';

export const authApi = {
  register: (payload) => api.post('/api/auth/register', payload).then((res) => res.data),
  login: (payload) => api.post('/api/auth/login', payload).then((res) => res.data),
  logout: () => api.post('/api/auth/logout').then((res) => res.data),
};
