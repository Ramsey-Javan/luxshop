import { api } from './client';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export const login = (credentials: LoginRequest) => 
  api.post<AuthResponse>('/auth/login', credentials);

export const logout = () => {
  localStorage.removeItem('admin_token');
};