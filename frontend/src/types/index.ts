export interface Product {
  id: number;
  title: string;
  description: string | null;
  price_cents: number;
  currency: string;
  category: 'jewelry' | 'artwork' | 'clothes' | 'shoes';
  filename: string;
  width: number | null;
  height: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface OrderItem {
  product_id: number;
  qty: number;
  title: string;
  price_cents: number;
}

export interface Order {
  id: number;
  buyer_name: string;
  buyer_phone: string;
  buyer_location: string;
  items_json: string; // will parse to OrderItem[]
  total_cents: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
}

export interface CreateOrderRequest {
  buyer_name: string;
  buyer_phone: string;
  buyer_location: string;
  items: { product_id: number; qty: number }[];
}

export interface LoginRequest {
  username: string;
  password: string;
}