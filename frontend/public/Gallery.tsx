import { useState, useEffect } from 'react';
import { api } from '../../api/client';
import { Product } from '../../types';

export default function Gallery() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Product[]>('/images', { params: { category } })
      .then(res => setProducts(res.data))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex gap-4 mb-6">
        {['all', 'jewelry', 'artwork', 'clothes', 'shoes'].map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat === 'all' ? null : cat)}
            className={`px-4 py-2 rounded ${category === cat || (cat === 'all' && !category) ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(p => (
            <div key={p.id} className="border rounded-lg overflow-hidden shadow">
              <img
                src={`/uploads/${p.filename}`}
                alt={p.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h3 className="font-bold">{p.title}</h3>
                <p className="text-gray-600 text-sm mt-1">{p.description?.slice(0, 60)}...</p>
                <p className="text-lg font-semibold mt-2">${(p.price_cents / 100).toFixed(2)}</p>
                <button
                  onClick={() => window.location.href = `/product/${p.id}`}
                  className="mt-3 w-full bg-blue-600 text-white py-2 rounded"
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