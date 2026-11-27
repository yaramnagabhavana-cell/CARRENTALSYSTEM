import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo />
            <p style={{ marginTop: 14, color: '#94a3b8', maxWidth: 340, fontSize: '0.92rem' }}>
              Your Journey. Your Car. Your Ease. Reliable car rentals and complete fleet lifecycle
              operations built for modern travelers and fleet operators.
            </p>
          </div>
          <div>
            <h4 style={{ color: '#fff', margin: '0 0 12px', fontSize: '0.95rem' }}>Platform</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
              <Link to="/">Home</Link>
              <Link to="/cars">Browse Cars</Link>
              <Link to="/login">Sign In</Link>
              <Link to="/register">Create Account</Link>
            </div>
          </div>
          <div>
            <h4 style={{ color: '#fff', margin: '0 0 12px', fontSize: '0.95rem' }}>Categories</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
              <Link to="/cars?category=Hatchback">Hatchback</Link>
              <Link to="/cars?category=Sedan">Sedan</Link>
              <Link to="/cars?category=SUV">SUV</Link>
              <Link to="/cars?category=Luxury">Luxury</Link>
              <Link to="/cars?category=MUV">MUV</Link>
            </div>
          </div>
          <div>
            <h4 style={{ color: '#fff', margin: '0 0 12px', fontSize: '0.95rem' }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem', color: '#94a3b8' }}>
              <span>support@driveease.in</span>
              <span>+91 98765 43210</span>
              <span>DriveEase Fleet Center, Hyderabad, India</span>
            </div>
          </div>
        </div>
        <div
          style={{
            paddingTop: 22,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.84rem',
            color: '#64748b',
          }}
        >
          <span>&copy; {new Date().getFullYear()} DriveEase Mobility. All rights reserved.</span>
          <span>Your Journey. Your Car. Your Ease.</span>
        </div>
      </div>
    </footer>
  );
}
