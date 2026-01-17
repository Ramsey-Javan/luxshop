import { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Product } from '../../types';
import { getProducts } from '../../api/products';

type Category = 'jewelry' | 'artwork' | 'clothes' | 'shoes';

const CATEGORIES: { id: Category; name: string; gradient: string }[] = [
  { id: 'jewelry', name: 'Jewelry', gradient: 'from-amber-400 to-rose-500' },
  { id: 'artwork', name: 'Artwork', gradient: 'from-emerald-400 to-cyan-500' },
  { id: 'clothes', name: 'Clothes', gradient: 'from-indigo-400 to-purple-500' },
  { id: 'shoes', name: 'Shoes', gradient: 'from-rose-500 to-orange-400' },
];

// Skeleton loader — inherits glassmorphism
const ProductSkeleton = () => (
  <div className="group bg-white/5 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/10 shadow-lg animate-pulse pointer-events-none">
    <div className="aspect-square bg-gray-800/30" />
    <div className="p-5">
      <div className="h-5 bg-gray-700 rounded w-3/4 mb-3" />
      <div className="h-4 bg-gray-700 rounded w-1/2 mb-4" />
      <div className="h-4 bg-gray-700 rounded w-1/3" />
    </div>
  </div>
);

const Gallery = () => {
  const location = useLocation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Handle reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Parse category from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryParam = params.get('category') as Category | null;
    setSelectedCategory(
      categoryParam && CATEGORIES.some(c => c.id === categoryParam) 
        ? categoryParam 
        : 'all'
    );
  }, [location.search]);

  // handle all response shapes
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const rawResponse = await getProducts(selectedCategory === 'all' ? undefined : selectedCategory);
        
        let productList: Product[] = [];
        
        if (Array.isArray(rawResponse)) {
          productList = rawResponse;
        } else if (Array.isArray(rawResponse?.items)) {
          productList = rawResponse.items;
        } else if (Array.isArray(rawResponse?.data)) {
          productList = rawResponse.data;
        } else {
          console.warn('Unexpected API response shape:', rawResponse);
          throw new Error('Invalid response format');
        }

        productList = productList.filter(p => 
          p && typeof p.id === 'number' && 
          typeof p.title === 'string' &&
          typeof p.price_cents === 'number'
        );

        setProducts(productList);
      } catch (err: any) {
        console.error('Failed to fetch products:', err);
        setError(err.message || 'Unable to load products. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory]);

  // fallback to []
  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') return products;
    return products.filter(p => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const CategoryChip = ({ 
    category, 
    isActive 
  }: { 
    category: { id: Category; name: string; gradient: string }, 
    isActive: boolean 
  }) => (
    <button
      onClick={() => {
        const url = category.id === 'all' 
          ? '/gallery' 
          : `/gallery?category=${category.id}`;
        window.history.pushState({}, '', url);
        setSelectedCategory(category.id);
      }}
      className={`px-5 py-2.5 rounded-full font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900
        ${
          isActive
            ? `bg-gradient-to-r ${category.gradient} text-white shadow-lg`
            : 'bg-white/5 text-gray-300 hover:bg-white/10'
        }`}
      aria-pressed={isActive}
    >
      {category.name}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-900 overflow-hidden">
      {/* BACKGROUND IMAGE — SAME AS HOME */}
      <div 
        className={`fixed inset-0 overflow-hidden transition-opacity duration-700 ${
          imageLoaded && !prefersReducedMotion ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <div className="absolute inset-0 w-full h-screen">
          <img
            src="/background/hero.jpg"
            alt=""
            onLoad={() => setImageLoaded(true)}
            className="w-full h-full object-cover"
            style={{
              transform: imageLoaded && !prefersReducedMotion ? 'scale(1.02)' : 'scale(1)',
              transition: prefersReducedMotion ? 'none' : 'transform 8s ease-out',
            }}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900/40 via-gray-900/60 to-gray-950/80" />
      </div>

      {/* CONTENT — LAYERED ON TOP */}
      <main className="relative z-10 min-h-screen overflow-y-auto pointer-events-auto">
        {/* Header */}
        <section aria-labelledby="gallery-heading" className="pt-20 sm:pt-24 pb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h1 
                id="gallery-heading"
                className="text-3xl sm:text-4xl font-light tracking-tight text-white drop-shadow-sm"
              >
                Our <span className="font-semibold bg-clip-text text-transparent bg-gradient-to-r from-amber-300 to-rose-400">Collections</span>
              </h1>
              <p className="mt-3 text-gray-400 font-light">
                Discover pieces crafted for distinction.
              </p>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-3 mb-10">
              <CategoryChip 
                category={{ id: 'all' as Category, name: 'All', gradient: '' }} 
                isActive={selectedCategory === 'all'} 
              />
              {CATEGORIES.map(cat => (
                <CategoryChip key={cat.id} category={cat} isActive={selectedCategory === cat.id} />
              ))}
            </div>
          </div>
        </section>

        {/* Error State */}
        {error && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
            <div className="bg-rose-900/30 border border-rose-500/30 rounded-xl p-4 text-center">
              <p className="text-rose-200">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 text-rose-300 hover:text-rose-100 font-medium"
              >
                ↻ Try Again
              </button>
            </div>
          </div>
        )}

        {/* Product Grid */}
        <section aria-label="Product gallery">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-400 text-lg">No items in this category yet.</p>
                <Link to="/gallery" className="mt-4 inline-block text-amber-300 hover:text-amber-100">
                  ← View All
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    className="group bg-white/5 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/10 shadow-lg 
                      hover:shadow-2xl hover:bg-white/10 transition-all duration-300 focus-within:ring-2 focus-within:ring-amber-400 pointer-events-auto"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        window.location.href = `/product/${product.id}`;
                      }
                    }}
                    aria-labelledby={`product-${product.id}-name`}
                  >
                    <div className="aspect-square relative overflow-hidden bg-gray-800/20">
                      <img
                        src={`${import.meta.env.VITE_API_BASE || ''}/uploads/${product.filename}`}
                        alt={product.title || 'Product image'}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      <span className={`absolute top-3 right-3 px-2.5 py-1 text-xs font-medium rounded-full text-white bg-gradient-to-r ${CATEGORIES.find(c => c.id === product.category)?.gradient || 'from-gray-600 to-gray-700'}`}>
                        {product.category?.charAt(0).toUpperCase() + product.category?.slice(1) || 'Item'}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 id={`product-${product.id}-name`} className="text-lg font-semibold text-white mb-1 truncate">
                        {product.title || 'Untitled'}
                      </h3>
                      <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                        {product.description || 'No description'}
                      </p>
                      <p className="text-amber-300 font-medium">
                        ${((product.price_cents || 0) / 100).toFixed(2)}
                      </p>
                    </div>
                    <div className="px-5 pb-5">
                      <Link
                        to={`/product/${product.id}`}
                        className="block w-full text-center py-2 rounded-lg bg-white/10 text-amber-200 hover:bg-white/20 transition-colors"
                        aria-label={`View details for ${product.title || 'this item'}`}
                      >
                        View Detail
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="h-12" aria-hidden="true" />
      </main>
    </div>
  );
};

export default Gallery;