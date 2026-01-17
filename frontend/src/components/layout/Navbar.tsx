import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const isAdmin = localStorage.getItem('admin_token') !== null;

  return (
    <nav className="bg-white shadow">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="text-2xl font-bold text-indigo-600">LuxShop</Link>
          
          <div className="flex items-center space-x-4">
            <Link to="/gallery" className="text-gray-600 hover:text-indigo-600">Shop</Link>
            <Link to="/cart" className="text-gray-600 hover:text-indigo-600">Cart</Link>
            
            {isAdmin ? (
              <div className="flex space-x-2">
                <button 
                  onClick={() => navigate('/admin')}
                  className="px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded"
                >
                  Admin
                </button>
                <button 
                  onClick={() => {
                    localStorage.removeItem('admin_token');
                    navigate('/admin/login');
                  }}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link 
                to="/admin/login" 
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
              >
                Admin Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}