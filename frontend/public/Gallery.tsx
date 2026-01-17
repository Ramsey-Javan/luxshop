import { useState, useEffect } from 'react';
import { getProducts } from '../../api/products';
import { Product } from '../../types';

export default function Gallery() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getProducts(category)
      .then(res => setProducts(res.data))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Shop Collection</h1>
        <div className="flex gap-2">
          {['all', 'jewelry', 'artwork', 'clothes', 'shoes'].map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat === 'all' ? null : cat)}
              className={`px-4 py-2 rounded ${
                category === cat || (cat === 'all' && !category)
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-200 text-gray-800'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : products.length === 0 ? (
        <p className="text-center text-gray-500">No products found in this category.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(p => (
            <div key={p.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition">
              <div className="h-48 overflow-hidden">
                <img
                  src={`/uploads/${p.filename}`}
                  alt={p.title}
                  className="w-full h-full object-cover"
                  onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/400x300?text=No+Image')}
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg">{p.title}</h3>
                <p className="text-gray-600 text-sm mt-1 line-clamp-2">{p.description}</p>
                <p className="text-xl font-bold mt-2">${(p.price_cents / 100).toFixed(2)}</p>
                <button
                  onClick={() => window.location.href = `/product/${p.id}`}
                  className="mt-3 w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}