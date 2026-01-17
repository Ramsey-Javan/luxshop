import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createOrder } from '../../api/orders';
import { getCartItems, clearCart } from '../../utils/cart';

export default function Checkout() {
  const [formData, setFormData] = useState({
    buyer_name: '',
    buyer_phone: '',
    buyer_location: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const items = getCartItems().map(item => ({ product_id: item.id, qty: item.qty }));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await createOrder({
        ...formData,
        items,
      });
      clearCart();
      navigate('/checkout/success');
    } catch (err) {
      alert('Order failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block mb-2 font-medium">Full Name</label>
          <input
            type="text"
            name="buyer_name"
            value={formData.buyer_name}
            onChange={handleChange}
            required
            className="w-full p-3 border rounded-lg"
          />
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Phone</label>
          <input
            type="tel"
            name="buyer_phone"
            value={formData.buyer_phone}
            onChange={handleChange}
            required
            className="w-full p-3 border rounded-lg"
          />
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Delivery Address</label>
          <textarea
            name="buyer_location"
            value={formData.buyer_location}
            onChange={handleChange}
            required
            rows={3}
            className="w-full p-3 border rounded-lg"
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}