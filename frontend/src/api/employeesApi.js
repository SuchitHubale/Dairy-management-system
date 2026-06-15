import api from './axios';

export const getEmployees = (params) => api.get('/employees', { params });
export const getEmployee = (id) => api.get(`/employees/${id}`);
export const createEmployee = (body) => api.post('/employees', body);
export const updateEmployee = (id, body) => api.put(`/employees/${id}`, body);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);
