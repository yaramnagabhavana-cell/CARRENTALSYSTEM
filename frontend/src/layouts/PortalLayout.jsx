import React from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

export default function PortalLayout({ children }) {
  const { user } = useAuth();

  return (
    <div>
      <Navbar />
      <div className="portal-layout">
        <Sidebar role={user?.role} />
        <main className="portal-content">{children}</main>
      </div>
    </div>
  );
}
