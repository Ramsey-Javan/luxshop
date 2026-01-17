import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminProducts, deleteProduct } from '../../api/products';
import { Product } from '../../types';
import ImageCropper from '../../components/admin/ImageCropper';

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    getAdminProducts()
      .then(res => setProducts(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleCrop = async (croppedArea: { x: number; y: number; width: number; height: number }) => {
    if (!selectedProduct) return;
    try {
      await fetch(`/api/admin/images/${selectedProduct.id}/crop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(croppedArea),
      });
      // Refresh
      getAdminProducts().then(res => setProducts(res.data));
    } catch (err) {
      alert('Crop failed');
    } finally {
      setShowCropper(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Products</h2>
        <button 
          onClick={() => navigate('/admin/products/new')}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          + Add Product
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => (
            <div key={product.id} className="border rounded-lg overflow-hidden">
              <div className="h-48 overflow-hidden">
                <img
                  src={`/uploads/${product.filename}`}
                  alt={product.title}
                  className="w-full h-full object-cover"
                  onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/400x300?text=No+Image')}
                />
              </div>
              <div className="p-4">
                <h3 className="font-bold">{product.title}</h3>
                <p className="text-gray-600 text-sm">{product.category}</p>
                <p className="text-lg font-semibold">${(product.price_cents / 100).toFixed(2)}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedProduct(product);
                      setShowCropper(true);
                    }}
                    className="text-sm bg-gray-200 px-2 py-1 rounded"
                  >
                    Crop
                  </button>
                  <button
                    onClick={() => navigate(`/admin/products/edit/${product.id}`)}
                    className="text-sm bg-blue-200 px-2 py-1 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this product?')) {
                        deleteProduct(product.id)
                          .then(() => setProducts(products.filter(p => p.id !== product.id)));
                      }
                    }}
                    className="text-sm bg-red-200 px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCropper && selectedProduct && (
        <ImageCropper
          src={`/uploads/${selectedProduct.filename}`}
          onCrop={handleCrop}
          onCancel={() => setShowCropper(false)}
        />
      )}
    </div>
  );
}