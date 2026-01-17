import { api } from './client';
import { Product } from '../types';

export const getProducts = (category?: string) => 
  api.get<Product[]>(`/images`, { params: { category } });

export const getProduct = (id: number) => 
  api.get<Product>(`/images/${id}`);

export const getAdminProducts = () => 
  api.get<Product[]>(`/admin/images`);

export const createProduct = (data: FormData) => 
  api.post<Product>('/admin/images', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

export const getProductById = async (id: number): Promise<Product> => {
  const res = await client.get(`/api/images/${id}`);
  return res.data; // assume raw Product object (not wrapped)
};

export const updateProduct = (id: number, data: FormData) => 
  api.put<Product>(`/admin/images/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

export const deleteProduct = (id: number) => 
  api.delete(`/admin/images/${id}`);

export const cropProductImage = (id: number, cropData: { x: number; y: number; width: number; height: number }) => 
  api.post(`/admin/images/${id}/crop`, cropData);

export const replaceProductImage = (id: number, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post(`/admin/images/${id}/replace`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};