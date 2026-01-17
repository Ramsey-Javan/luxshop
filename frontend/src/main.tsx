import './index.css';
import React from 'react';
import ReactDOM, { createRoot } from 'react-dom/client';
import { BrowserRouter, createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App.tsx';
import Home from './pages/Public/Home';
import Gallery from './pages/Public/Gallery';
import ProductDetail from './pages/Public/ProductDetail';
import Cart from './pages/Public/Cart';
import Checkout from './pages/Public/Checkout';
import Login from './pages/Admin/Login';
import Dashboard from './pages/Admin/Dashboard';
import Products from './pages/Admin/Products';
import Orders from './pages/Admin/Orders';
import ErrorBoundary from './ErrorBoundary.tsx';

const root = document.getElementById('root')!;
createRoot(root).render(
  <React.StrictMode>
    <BrowserRouter>
     <ErrorBoundary>
       <App />
     </ErrorBoundary>
    </BrowserRouter>
  </React.StrictMode>  
);

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'gallery', element: <Gallery /> },
      { path: 'product/:id', element: <ProductDetail /> },
      { path: 'cart', element: <Cart /> },
      { path: 'checkout', element: <Checkout /> },
      { path: 'admin/login', element: <Login /> },
      {
        path: 'admin',
        element: <Dashboard />,
        children: [
          { index: true, element: <Products /> },
          { path: 'products', element: <Products /> },
          { path: 'orders', element: <Orders /> },
        ],
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);