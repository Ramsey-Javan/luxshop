// src/api/orders.ts
import { api } from './client';
import { CreateOrderRequest, Order } from '../types';

export const createOrder = (order: CreateOrderRequest) => 
  api.post<Order>('/orders', order);

export const getAdminOrders = () => 
  api.get<Order[]>('/admin/orders');

export const updateOrderStatus = (id: number, status: string) => 
  api.put(`/admin/orders/${id}/status`, { status });