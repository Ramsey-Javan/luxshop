import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCartItems, removeFromCart, updateQuantity } from '../../utils/cart';
import { Product } from '../../types';

export default function Cart() {
  const [items, setItems] = useState<{ id: number; title: string; price_cents: number; filename: string; qty: number }[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setItems(getCartItems());
  }, []);

  const removeFromCartHandler = (id: number) => {
    removeFromCart(id);
    setItems(getCartItems());
  };

  const updateQuantityHandler = (id: number, qty: number) => {
    updateQuantity(id, qty);
    setItems(getCartItems());
  };

  const total = items.reduce((sum, item) => sum + item.price_cents * item.qty, 0);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Your Shopping Cart</h1>
      
      {items.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">Your cart is empty.</p>
          <button
            onClick={() => navigate('/gallery')}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-6">
            {items.map(item => (
              <div key={item.id} className="flex border rounded-lg p-4">
                <img 
                  src={`/uploads/${item.filename}`} 
                  alt={item.title} 
                  className="w-24 h-24 object-cover rounded"
                  onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/100?text=No+Image')}
                />
                <div className="ml-4 flex-1">
                  <h3 className="font-bold">{item.title}</h3>
                  <p className="text-lg">${(item.price_cents / 100).toFixed(2)}</p>
                  <div className="flex items-center mt-2">
                    <button 
                      onClick={() => updateQuantityHandler(item.id, Math.max(1, item.qty - 1))}
                      className="w-8 h-8 bg-gray-200 rounded-l hover:bg-gray-300"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={item.qty}
                      min="1"
                      onChange={e => updateQuantityHandler(item.id, Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-12 text-center border-y border-gray-300"
                    />
                    <button 
                      onClick={() => updateQuantityHandler(item.id, item.qty + 1)}
                      className="w-8 h-8 bg-gray-200 rounded-r hover:bg-gray-300"
                    >
                      +
                    </button>
                    <button 
                      onClick={() => removeFromCartHandler(item.id)}
                      className="ml-4 text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t pt-6">
            <div className="flex justify-between text-2xl font-bold">
              <span>Total:</span>
              <span>${(total / 100).toFixed(2)}</span>
            </div>
            <button
              onClick={() => navigate('/checkout')}
              className="mt-6 w-full bg-indigo-600 text-white py-4 rounded-lg hover:bg-indigo-700 transition"
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}