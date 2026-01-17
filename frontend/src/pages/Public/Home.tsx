import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [bgReady, setBgReady] = useState(false);

  // Handle reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Handle background readiness (FOUC fix)
  const handleBgReady = useCallback(() => {
    if (!bgReady) {
      document.body.classList.add('bg-ready');
      setBgReady(true);
    }
  }, [bgReady]);

  useEffect(() => {
    // Preload image + timeout guard
    const img = new Image();
    let timeoutId: NodeJS.Timeout;

    const onReady = () => {
      setImageLoaded(true); 
      handleBgReady();      
    };

    img.src = '/background/hero.jpg';
    img.onload = onReady;
    img.onerror = () => {
      // Fallback: mark ready even if image fails (after short delay)
      timeoutId = setTimeout(onReady, 300);
    };

    // Max wait: 1.2s (prevents long hangs)
    timeoutId = setTimeout(onReady, 1200);

    return () => {
      img.onload = null;
      img.onerror = null;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [handleBgReady]);


  return (
    <div className="min-h-screen bg-gray-900 overflow-hidden">
      {/* FIXED BACKGROUND — no FOUC */}
      <div 
        className="fixed inset-0 overflow-hidden pointer-events-none z-0"
        aria-hidden="true"
      >
        <div className="absolute inset-0 w-full h-screen pointer-events-auto">
          <img
            src="/background/hero.jpg"
            alt=""
            className="w-full h-full object-cover"
            style={{
              opacity: imageLoaded ? 1 : 0,
              transform: imageLoaded && !prefersReducedMotion 
                ? 'scale(1.02)' 
                : 'scale(1)',
              transition: prefersReducedMotion 
                ? 'opacity 0.4s' 
                : 'opacity 0.6s, transform 8s ease-out',
            }}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900/40 via-gray-900/60 to-gray-950/80 pointer-events-none" />
      </div>

      {/* CONTENT (body.bg-ready) */}
      <main className="relative z-10 min-h-screen overflow-y-auto">
        {/* Hero */}
        <section aria-label="Luxury introduction" className="pt-20 sm:pt-28 pb-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 
              className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight text-white drop-shadow-sm"
              style={{ lineHeight: '1.1' }}
            >
              <span className="block">Where</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-rose-300 to-amber-200 font-semibold mt-2">
                Craft Meets Desire
              </span>
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl text-gray-200 font-light">
              Curated collections of jewelry, art, clothing, and footwear — each piece a statement of refined taste.
            </p>
            <div className="mt-10 flex justify-center">
              <Link
                to="/gallery"
                className="group relative inline-flex items-center justify-center px-8 py-4 rounded-full 
                  bg-white/10 backdrop-blur-sm border border-white/20 shadow-lg 
                  text-white font-medium hover:bg-white/20 transition-all duration-300
                  focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-gray-900"
                aria-label="Browse our collections"
              >
                <span>Discover Collections</span>
                <svg
                  className="ml-2 -mr-1 h-5 w-5 group-hover:translate-x-1 transition-transform"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section aria-labelledby="collections-heading" className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 
                id="collections-heading"
                className="text-3xl sm:text-4xl font-light tracking-tight text-white"
              >
                Curated <span className="font-semibold bg-clip-text text-transparent bg-gradient-to-r from-amber-200 to-rose-300">Collections</span>
              </h2>
              <p className="mt-4 max-w-2xl mx-auto text-gray-300 font-light">
                Each category is thoughtfully assembled to reflect timeless elegance and contemporary sophistication.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {[
                { id: 'jewelry', name: 'Jewelry', desc: 'Timeless elegance, handcrafted in gold & diamonds' },
                { id: 'artwork', name: 'Artwork', desc: 'Curated pieces from emerging & master artists' },
                { id: 'clothes', name: 'Clothes', desc: 'Tailored luxury for the modern connoisseur' },
                { id: 'shoes', name: 'Shoes', desc: 'Italian leather, sculpted for comfort and grace' },
              ].map((cat) => (
                <article
                  key={cat.id}
                  className="group relative bg-white/5 backdrop-blur-xl rounded-2xl p-5 sm:p-6 
                    border border-white/10 shadow-lg hover:shadow-2xl hover:bg-white/10
                    transition-all duration-300"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      window.location.href = `/gallery?category=${cat.id}`;
                    }
                  }}
                  aria-labelledby={`cat-${cat.id}`}
                >
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400/60 to-rose-400/60 rounded-t-2xl" />
                  <h3 id={`cat-${cat.id}`} className="text-xl font-semibold text-white mb-2">{cat.name}</h3>
                  <p className="text-gray-300 text-sm font-light mb-4">{cat.desc}</p>
                  <Link
                    to={`/gallery?category=${cat.id}`}
                    className="inline-flex items-center text-sm text-amber-200 hover:text-amber-100 transition-colors"
                    aria-label={`Explore ${cat.name}`}
                  >
                    Explore →
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Value prop */}
        <section aria-label="Commitment to excellence" className="py-12 sm:py-16 border-t border-gray-800/50">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-light text-white">
              A Commitment to <span className="font-semibold text-amber-200">Excellence</span>
            </h2>
            <p className="mt-6 text-lg text-gray-300 font-light">
              Every piece is authenticated, ethically sourced, and delivered with white-glove care.
            </p>
          </div>
        </section>
      </main>

      <div className="h-16" aria-hidden="true" />
    </div>
  );
};

export default Home;