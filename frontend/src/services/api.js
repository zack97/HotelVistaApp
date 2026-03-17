import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE, timeout: 15000 });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('hotel_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('hotel_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const roomsAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  getOne: (id) => api.get(`/rooms/${id}`),
  checkAvailability: (id, params) => api.get(`/rooms/${id}/availability`, { params }),
};

export const reservationsAPI = {
  create: (data) => api.post('/reservations', data),
  getMy: () => api.get('/reservations/my'),
  getOne: (id) => api.get(`/reservations/${id}`),
  cancel: (id) => api.put(`/reservations/${id}/cancel`),
};

export const reviewsAPI = {
  getRoomReviews: (roomId) => api.get(`/reviews/room/${roomId}`),
  getAll: () => api.get('/reviews/all'),
  getMy: () => api.get('/reviews/my'),
  create: (data) => api.post('/reviews', data),
  delete: (id) => api.delete(`/reviews/${id}`),
};

export const chatAPI = {
  send: (data) => api.post('/chat/send', data),
  getConversation: (userId) => api.get(`/chat/conversation/${userId}`),
  getConversations: () => api.get('/chat/conversations'),
  getUnreadCount: () => api.get('/chat/unread-count'),
  getAdminId: () => api.get('/chat/admin-id'),
};

export const paymentAPI = {
  pay: (reservationId, data) => api.post(`/payments/pay/${reservationId}`, data),
  getMy: () => api.get('/payments/my'),
  getByReservation: (id) => api.get(`/payments/reservation/${id}`),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  // Users
  getUsers: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  // Rooms
  getRooms: () => api.get('/admin/rooms'),
  createRoom: (data) => api.post('/admin/rooms', data),
  updateRoom: (id, data) => api.put(`/admin/rooms/${id}`, data),
  deleteRoom: (id) => api.delete(`/admin/rooms/${id}`),
  toggleAvailability: (id) => api.put(`/admin/rooms/${id}/toggle-availability`),
  // Reservations
  getReservations: () => api.get('/admin/reservations'),
  validateReservation: (id) => api.put(`/admin/reservations/${id}/validate`),
  cancelReservation: (id) => api.put(`/admin/reservations/${id}/cancel`),
  completeReservation: (id) => api.put(`/admin/reservations/${id}/complete`),
  // Reviews
  getReviews: () => api.get('/admin/reviews'),
  hideReview: (id) => api.put(`/admin/reviews/${id}/hide`),
  publishReview: (id) => api.put(`/admin/reviews/${id}/publish`),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
};

export const contactAPI = {
  send: (data) => api.post('/contact', data),
};

export default api;
