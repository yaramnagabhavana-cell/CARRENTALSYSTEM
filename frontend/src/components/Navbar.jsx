import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className={`container navbar-inner ${menuOpen ? 'nav-mobile-open' : ''}`}>
        <Link to="/" onClick={() => setMenuOpen(false)}>
          <Logo />
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {isAuthenticated && (
          <nav className="nav-links">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/cars" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Browse Cars
            </NavLink>
            <a href="/#about" className="nav-link">
              About
            </a>
            <a href="/#contact" className="nav-link">
              Contact
            </a>
            <NavLink
              to={isAdmin ? '/admin/dashboard' : '/customer/dashboard'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Dashboard
            </NavLink>
          </nav>
        )}

        <div className="nav-actions">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn btn-outline-light btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          ) : (
            <>
              {!isAdmin && (
                <Link
                  to="/customer/notifications"
                  className="btn btn-outline-light btn-sm"
                  title="Notifications"
                >
                  <Bell size={16} />
                </Link>
              )}
              <span style={{ fontSize: '0.88rem', color: '#cbd5e1', fontWeight: 500 }}>
                {user?.fullName}
              </span>
              <button type="button" onClick={handleLogout} className="btn btn-outline-light btn-sm">
                <LogOut size={15} />
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
