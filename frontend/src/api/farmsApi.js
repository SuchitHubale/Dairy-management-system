import api from './axios';

export const getFarms = (params) => api.get('/farms', { params });
export const getFarm = (id) => api.get(`/farms/${id}`);
export const createFarm = (body) => api.post('/farms', body);
export const updateFarm = (id, body) => api.put(`/farms/${id}`, body);
export const deleteFarm = (id) => api.delete(`/farms/${id}`);
