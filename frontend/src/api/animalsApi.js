import api from './axios';

export const getAnimals = (params) => api.get('/animals', { params });
export const getAnimal = (id) => api.get(`/animals/${id}`);
export const getAnimalsByBranch = (branchId, params) =>
  api.get(`/animals/branch/${branchId}`, { params });
export const createAnimal = (body) => api.post('/animals', body);
export const updateAnimal = (id, body) => api.put(`/animals/${id}`, body);
export const deleteAnimal = (id) => api.delete(`/animals/${id}`);
