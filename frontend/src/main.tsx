import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App';
import Gallery from './pages/Public/Gallery';
import ProductPage from './pages/Public/ProductPage';
import Cart from './pages/Public/Cart';
import Checkout from './pages/Public/Checkout';
import OrderSuccess from './pages/Public/OrderSuccess';
import Login from './pages/Admin/Login';
import Dashboard from './pages/Admin/Dashboard';
import Orders from './pages/Admin/Orders';
import Products from './pages/Admin/Products';
import ImageEditor from './pages/Admin/ImageEditor';

const router = createBrowserRouter([
  { path: "/", element: <App />, children: [
    { index: true, element: <Gallery /> },
    { path: "product/:id", element: <ProductPage /> },
    { path: "cart", element: <Cart /> },
    { path: "checkout", element: <Checkout /> },
    { path: "order/success", element: <OrderSuccess /> },
    { path: "admin/login", element: <Login /> },
    { path: "admin", element: <Dashboard />, children: [
      { index: true, element: <Orders /> },
      { path: "orders", element: <Orders /> },
      { path: "products", element: <Products /> },
      { path: "products/:id/edit", element: <ImageEditor /> },
    ]},
  ]}
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);