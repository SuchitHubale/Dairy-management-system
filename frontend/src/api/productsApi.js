import api from './axios';

export const getProducts = (params) => api.get('/products', { params });
export const getProduct = (id) => api.get(`/products/${id}`);
export const getLowStockProducts = () => api.get('/products/low-stock');
export const createProduct = (body) => api.post('/products', body);
export const updateProduct = (id, body) => api.put(`/products/${id}`, body);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const updateProductStock = (id, quantity) =>
  api.put(`/products/${id}/stock`, { quantity });
