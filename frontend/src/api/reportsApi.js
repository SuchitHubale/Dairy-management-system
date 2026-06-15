import api from './axios';

export const getDashboardReport = () => api.get('/reports/dashboard');
