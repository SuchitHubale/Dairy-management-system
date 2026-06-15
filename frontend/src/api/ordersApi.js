import api from './axios';

export const getOrders = (params) => api.get('/orders', { params });
export const getOrder = (id) => api.get(`/orders/${id}`);
export const createOrder = (body) => api.post('/orders', body);
export const updateOrder = (id, body) => api.put(`/orders/${id}`, body);
export const updateOrderStatus = (id, status) =>
  api.put(`/orders/${id}/status`, { status });
export const deleteOrder = (id) => api.delete(`/orders/${id}`);
