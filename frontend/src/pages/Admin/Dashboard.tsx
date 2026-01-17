import { Outlet } from 'react-router-dom';

export default function Dashboard() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-gray-600">Manage products, orders, and users.</p>
      </div>
      <Outlet />
    </div>
  );
}