import { Product } from '../types';

interface CartItem extends Product {
  qty: number;
}

export const getCartItems = (): CartItem[] => {
  try {
    const items = localStorage.getItem('cart');
    return items ? JSON.parse(items) : [];
  } catch {
    return [];
  }
};

export const addToCart = (item: CartItem) => {
  const cart = getCartItems();
  const existing = cart.find(i => i.id === item.id);
  if (existing) {
    existing.qty += item.qty;
  } else {
    cart.push(item);
  }
  localStorage.setItem('cart', JSON.stringify(cart));
};

export const removeFromCart = (id: number) => {
  const cart = getCartItems().filter(item => item.id !== id);
  localStorage.setItem('cart', JSON.stringify(cart));
};

export const updateQuantity = (id: number, qty: number) => {
  const cart = getCartItems();
  const item = cart.find(i => i.id === id);
  if (item) {
    item.qty = Math.max(1, qty);
  }
  localStorage.setItem('cart', JSON.stringify(cart));
};

export const clearCart = () => {
  localStorage.removeItem('cart');
};