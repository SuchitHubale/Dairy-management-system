import api from './axios';

export const getDeliveries = (params) => api.get('/deliveries', { params });
export const getPendingDeliveries = () => api.get('/deliveries/pending');
export const getDelivery = (id) => api.get(`/deliveries/${id}`);
export const createDelivery = (body) => api.post('/deliveries', body);
export const updateDelivery = (id, body) => api.put(`/deliveries/${id}`, body);
export const updateDeliveryStatus = (id, body) => api.put(`/deliveries/${id}/status`, body);
export const deleteDelivery = (id) => api.delete(`/deliveries/${id}`);
