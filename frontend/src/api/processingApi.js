import api from './axios';

export const getBatches = (params) => api.get('/processing', { params });
export const getBatch = (id) => api.get(`/processing/${id}`);
export const createBatch = (body) => api.post('/processing', body);
export const updateBatch = (id, body) => api.put(`/processing/${id}`, body);
export const deleteBatch = (id) => api.delete(`/processing/${id}`);
export const completeBatch = (id) => api.put(`/processing/${id}/complete`);
