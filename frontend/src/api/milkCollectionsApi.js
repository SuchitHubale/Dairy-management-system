import api from './axios';

export const getMilkCollections = (params) => api.get('/milk-collections', { params });
export const getMilkCollection = (id) => api.get(`/milk-collections/${id}`);
export const getDailySummary = (params) => api.get('/milk-collections/summary/daily', { params });
export const createMilkCollection = (body) => api.post('/milk-collections', body);
export const updateMilkCollection = (id, body) => api.put(`/milk-collections/${id}`, body);
export const deleteMilkCollection = (id) => api.delete(`/milk-collections/${id}`);
