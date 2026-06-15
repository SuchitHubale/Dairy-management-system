import api from './axios';

export const getFarmers = (params) => api.get('/farmers', { params });
export const getFarmer = (id) => api.get(`/farmers/${id}`);
export const getFarmersByBranch = (branchId, params) =>
  api.get(`/farmers/branch/${branchId}`, { params });
export const createFarmer = (body) => api.post('/farmers', body);
export const updateFarmer = (id, body) => api.put(`/farmers/${id}`, body);
export const deleteFarmer = (id) => api.delete(`/farmers/${id}`);
