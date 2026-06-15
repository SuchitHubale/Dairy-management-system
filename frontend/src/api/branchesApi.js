import api from './axios';

export const getBranches = (params) => api.get('/branches', { params });
export const getBranch = (id) => api.get(`/branches/${id}`);
export const getBranchesByFarm = (farmId, params) =>
  api.get(`/branches/farm/${farmId}`, { params });
export const createBranch = (body) => api.post('/branches', body);
export const updateBranch = (id, body) => api.put(`/branches/${id}`, body);
export const deleteBranch = (id) => api.delete(`/branches/${id}`);
