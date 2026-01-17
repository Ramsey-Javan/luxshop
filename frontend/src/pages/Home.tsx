export default function Home() {
  return (
    <div className="text-center py-12">
      <h1 className="text-5xl font-bold text-gray-800 mb-6">Luxury Redefined</h1>
      <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
        Discover exquisite jewelry, captivating artwork, elegant clothing, and premium footwear — all in one place.
      </p>
      <div className="flex justify-center space-x-4">
        <a 
          href="/gallery" 
          className="px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          Explore Collection
        </a>
        <a 
          href="/cart" 
          className="px-8 py-3 border-2 border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition"
        >
          View Cart
        </a>
      </div>
    </div>
  );
}