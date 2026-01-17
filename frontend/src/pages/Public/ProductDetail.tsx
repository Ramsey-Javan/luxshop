import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Product } from '../../types';
import { getProductById } from '../../api/products';
import { addToCart, getCartItems } from '../../utils/cart';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [inCart, setInCart] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const mainImageRef = useRef<HTMLImageElement>(null);

  // Handle reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Fetch product
  useEffect(() => {
    if (!id) {
      setError('Product ID missing.');
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getProductById(Number(id));
        setProduct(data);
      } catch (err: any) {
        console.error('Failed to fetch product:', err);
        setError(err.message || 'Product not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Check if already in cart (for button state)
  useEffect(() => {
    if (product) {
      const cart = getCartItems();
      setInCart(cart.some(item => item.id === product.id));
    }
  }, [product]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({ ...product, quantity });
    setInCart(true);
    
    // Optional: visual feedback
    const button = document.getElementById('add-to-cart-btn');
    if (button) {
      button.classList.add('ring-4', 'ring-amber-400/50');
      setTimeout(() => button.classList.remove('ring-4', 'ring-amber-400/50'), 1000);
    }
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity(prev => Math.max(1, prev + delta));
  };

  if (loading) {
    // Loading: inherit background, show skeleton
    return (
      <div className="min-h-screen bg-gray-900 overflow-hidden">
        <div className="fixed inset-0 bg-gradient-to-b from-gray-900/40 via-gray-900/60 to-gray-950/80" aria-hidden="true" />
        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 w-full h-screen">
            <div className="w-full h-full bg-gray-800 animate-pulse" />
          </div>
        </div>
        <main className="relative z-10 min-h-screen overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="bg-gray-800/30 animate-pulse rounded-2xl aspect-square" />
              <div className="space-y-6">
                <div className="h-8 bg-gray-800/30 rounded w-3/4" />
                <div className="h-6 bg-gray-800/30 rounded w-1/2" />
                <div className="h-20 bg-gray-800/30 rounded" />
                <div className="flex gap-4">
                  <div className="h-10 w-10 bg-gray-800/30 rounded" />
                  <div className="h-10 w-24 bg-gray-800/30 rounded" />
                </div>
                <div className="h-12 bg-gray-800/30 rounded-xl max-w-xs" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center p-8 bg-white/5 backdrop-blur-lg rounded-xl border border-white/10 max-w-md">
          <h2 className="text-xl font-semibold text-white mb-2">Oops.</h2>
          <p className="text-gray-300 mb-4">{error || 'Product not available.'}</p>
          <button
            onClick={() => navigate('/gallery')}
            className="px-6 py-2 bg-amber-500 text-white rounded-full hover:bg-amber-600 transition-colors"
          >
            ← Back to Gallery
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 overflow-hidden">
      {/* BACKGROUND  */}
      <div className="fixed inset-0 bg-gradient-to-b from-gray-900/40 via-gray-900/60 to-gray-950/80" aria-hidden="true" />

      <main className="relative z-10 min-h-screen overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-amber-300 hover:text-amber-100 mb-8 group"
            aria-label="Go back"
          >
            <svg
              className="h-5 w-5 mr-1 group-hover:-translate-x-1 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Image Gallery */}
            <div className="space-y-4">
              {/* Main Image */}
              <div 
                className="aspect-square bg-gray-800/20 rounded-2xl overflow-hidden relative group"
                role="region"
                aria-label="Product image"
              >
                <img
                  ref={mainImageRef}
                  src={`${import.meta.env.VITE_API_BASE || ''}/uploads/${product.filename}`}
                  alt={product.title}
                  onLoad={() => setImageLoaded(true)}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    imageLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                {!imageLoaded && (
                  <div className="absolute inset-0 bg-gray-800 animate-pulse" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <div className="absolute top-4 left-4 px-3 py-1.5 bg-black/50 backdrop-blur-sm text-white text-sm rounded-full">
                  {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
                </div>
              </div>

              {/* Thumbnails — future expansion */}
              {/* <div className="flex gap-3">
                <button className="w-16 h-16 rounded-lg bg-gray-800/30 border-2 border-amber-500/50 flex-shrink-0"></button>
                <button className="w-16 h-16 rounded-lg bg-gray-800/30 flex-shrink-0"></button>
              </div> */}
            </div>

            {/* Product Info */}
            <div className="flex flex-col">
              <h1 className="text-3xl font-light text-white mb-2">{product.title}</h1>
              <p className="text-amber-300 text-xl font-medium mb-4">
                ${(product.price_cents / 100).toFixed(2)}
              </p>
              <p className="text-gray-300 font-light mb-6 leading-relaxed">
                {product.description}
              </p>

              {/* Quantity Selector — Luxury Stepper */}
              <div className="flex items-center gap-4 mb-8">
                <label htmlFor="quantity" className="text-gray-400 font-medium">Qty:</label>
                <div className="flex items-center bg-white/5 backdrop-blur-md rounded-full border border-white/10">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-white transition-colors"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                  >
                    −
                  </button>
                  <span className="w-12 text-center text-white font-medium">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-white transition-colors"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  id="add-to-cart-btn"
                  onClick={handleAddToCart}
                  disabled={inCart}
                  className={`flex-1 py-4 rounded-full font-medium transition-all duration-300 flex items-center justify-center gap-2
                    ${
                      inCart
                        ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-amber-500 to-rose-500 text-white hover:from-amber-600 hover:to-rose-600 shadow-lg'
                    }`}
                >
                  {inCart ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      In Cart
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Add to Cart
                    </>
                  )}
                </button>

                <button
                  onClick={() => navigate('/checkout')}
                  className="py-4 px-6 bg-white/5 backdrop-blur-md text-amber-300 rounded-full font-medium border border-white/10 hover:bg-white/10 transition-colors"
                >
                  Proceed to Checkout
                </button>
              </div>

              {/* Trust Badges */}
              <div className="mt-10 pt-6 border-t border-gray-800/50">
                <h3 className="text-gray-400 font-light text-sm mb-3">Why Choose This Piece?</h3>
                <ul className="space-y-2 text-gray-500 text-sm">
                  <li className="flex items-start">
                    <svg className="h-5 w-5 text-amber-400 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Authenticated & ethically sourced
                  </li>
                  <li className="flex items-start">
                    <svg className="h-5 w-5 text-amber-400 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Free insured shipping worldwide
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductDetail;