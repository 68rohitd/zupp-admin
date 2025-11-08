

import React from 'react';
import { Link, Outlet } from 'react-router-dom';


const MainLayout: React.FC = () => {
  return (
    <div className="container" style={{ position: 'relative', minHeight: '100vh' }}>
      <div className="header">
        <h1>Zupp Admin Dashboard</h1>
        <p>Product Image Management Tool</p>
      </div>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default function LayoutWithFab() {
  return <>
    <MainLayout />
    {/* Only one button, fixed to bottom right */}
    <Link to="/add-product" className="add-product-button always-fixed">+</Link>
  </>;
}
