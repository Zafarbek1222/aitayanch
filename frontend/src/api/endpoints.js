import api from './axios.js';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  refreshToken: () => api.post('/auth/refresh-token'),
  logout: () => api.post('/auth/logout'),
  completeOnboarding: (data) => api.post('/auth/onboarding', data),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getAllUsers: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  getStaffMembers: (params) => api.get('/users/staff/all', { params }),
  createStaff: (data) => api.post('/users/staff', data),
  updateStaff: (id, data) => api.put(`/users/staff/${id}`, data),
  deleteStaff: (id) => api.delete(`/users/staff/${id}`),
};

export const issueAPI = {
  createIssue: (data) => api.post('/issues', data),
  getUserIssues: (params) => api.get('/issues/my', { params }),
  getIssueById: (id) => api.get(`/issues/${id}`),
  getStaffIssues: (params) => api.get('/issues/staff/assigned', { params }),
  getAllIssues: (params) => api.get('/issues/admin/all', { params }),
  updateIssueStatus: (id, data) => api.put(`/issues/${id}/status`, data),
  confirmResolution: (id, data) => api.post(`/issues/${id}/confirm-resolution`, data),
  addNote: (id, data) => api.post(`/issues/${id}/notes`, data),
  getIssueNotes: (id) => api.get(`/issues/${id}/notes`),
  getStats: () => api.get('/issues/admin/stats'),
  assignIssue: (id, data) => api.post(`/issues/${id}/assign`, data),
};

export const locationAPI = {
  getActiveLocations: () => api.get('/locations'),
  getAllLocations: (params) => api.get('/locations/all', { params }),
  createLocation: (data) => api.post('/locations', data),
  updateLocation: (id, data) => api.put(`/locations/${id}`, data),
  deleteLocation: (id) => api.delete(`/locations/${id}`),
};

export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

export const auditLogAPI = {
  getAuditLogs: (params) => api.get('/audit-logs', { params }),
};

export const categoryAPI = {
  getActiveCategories: () => api.get('/categories/active'),
  getAllCategories: (params) => api.get('/categories', { params }),
  getCategoryById: (id) => api.get(`/categories/${id}`),
  createCategory: (data) => api.post('/categories', data),
  updateCategory: (id, data) => api.put(`/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
  getCategoryStats: () => api.get('/categories/stats'),
};

export const chatAPI = {
  getConversations: (params) => api.get('/chat/conversations', { params }),
  getMessages: (otherUserId, params) => api.get(`/chat/messages/${otherUserId}`, { params }),
  sendMessage: (data) => api.post('/chat/messages', data),
  markAsRead: (messageId) => api.put(`/chat/messages/${messageId}/read`),
  getUnreadCount: () => api.get('/chat/unread-count'),
  getMessagesByIssue: (issueId, params) => api.get(`/chat/issue/${issueId}`, { params }),
};
