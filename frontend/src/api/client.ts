import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

const API_BASE = import.meta.env.PROD 
  ? '/api' 
  : 'http://localhost:8000/api';

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// Auth interceptor
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('admin_token');
  if (token && config.url?.startsWith('/admin')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Refresh on 401
api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401 && error.config.url?.startsWith('/admin')) {
      localStorage.removeItem('admin_token');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);