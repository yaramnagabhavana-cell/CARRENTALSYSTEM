import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, CheckCircle2, Clock, Mail, MapPin, Phone, Search, ShieldCheck, Wrench } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import VehicleCard from '../components/VehicleCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import { vehicleApi } from '../api/vehicleApi';

export default function HomePage() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const loadHomeData = async () => {
    setLoading(true);
    setError('');
    try {
      const [vehiclesData, categoriesData] = await Promise.all([
        vehicleApi.getAvailable({}),
        vehicleApi.getCategories(),
      ]);
      setVehicles(vehiclesData.slice(0, 6));
      setCategories(categoriesData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    navigate(`/cars?${params.toString()}`);
  };

  return (
    <div>
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span
              style={{
                display: 'inline-block',
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(37, 99, 235, 0.2)',
                color: '#93c5fd',
                fontSize: '0.82rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                marginBottom: 16,
              }}
            >
              YOUR JOURNEY. YOUR CAR. YOUR EASE.
            </span>
            <h1 className="hero-title">Find Your Perfect Ride</h1>
            <p className="hero-subtitle">
              Explore our collection of cars and book your next journey with a simple and convenient
              rental experience.
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <Link to="/cars" className="btn btn-primary btn-lg">
                Explore Cars
              </Link>
              <Link to="/register" className="btn btn-outline-light btn-lg">
                Get Started
              </Link>
            </div>
          </div>

          <div className="hero-image-card">
            <img
              src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85"
              alt="DriveEase fleet showcase vehicle"
            />
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="container" style={{ marginTop: -34, position: 'relative', zIndex: 10 }}>
        <form
          onSubmit={handleQuickSearch}
          className="card"
          style={{ padding: 20, boxShadow: 'var(--shadow-lg)' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr auto', gap: 12, alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Search Vehicle</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search by car name, brand, or model..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.categoryId} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ height: 42 }}>
              <Search size={17} /> Find Cars
            </button>
          </div>
        </form>
      </section>

      {/* Featured Vehicles */}
      <section className="container" style={{ paddingTop: 64 }}>
        <div className="page-header">
          <div>
            <h2 className="page-title">Featured Vehicles</h2>
            <p className="page-subtitle">Live availability from our inspected rental fleet</p>
          </div>
          <Link to="/cars" className="btn btn-outline">
            View All Vehicles
          </Link>
        </div>

        {loading && <Loading text="Loading available vehicles..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={loadHomeData} />}
        {!loading && !error && vehicles.length === 0 && (
          <EmptyState
            title="No vehicles available."
            description="Check back soon or browse all fleet vehicles to filter by future travel dates."
          />
        )}
        {!loading && !error && vehicles.length > 0 && (
          <div className="vehicles-grid">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.vehicleId} vehicle={vehicle} />
            ))}
          </div>
        )}
      </section>

      {/* Vehicle Categories */}
      <section className="container" style={{ paddingTop: 64 }}>
        <h2 className="page-title" style={{ marginBottom: 8 }}>
          Vehicle Categories
        </h2>
        <p className="page-subtitle" style={{ marginBottom: 24 }}>
          Choose the right vehicle class for daily commutes, family trips, or executive travel
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16 }}>
          {categories.map((cat) => (
            <Link
              key={cat.categoryId}
              to={`/cars?category=${encodeURIComponent(cat.name)}`}
              className="card"
              style={{ transition: 'transform 0.15s ease' }}
            >
              <div className="card-body">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <Car size={20} color="#2563eb" />
                  <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#0f172a' }}>{cat.name}</h3>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
                  {cat.description || `Explore ${cat.name} models`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose DriveEase */}
      <section id="about" style={{ background: '#ffffff', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', marginTop: 64, padding: '64px 0' }}>
        <div className="container">
          <h2 className="page-title" style={{ textAlign: 'center', marginBottom: 10 }}>
            Why Choose DriveEase?
          </h2>
          <p className="page-subtitle" style={{ textAlign: 'center', marginBottom: 36 }}>
            Engineered for transparent availability, conflict-free reservations, and fleet reliability
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22 }}>
            <div className="card">
              <div className="card-body">
                <ShieldCheck size={28} color="#2563eb" />
                <h3 style={{ margin: '12px 0 8px', fontSize: '1.1rem' }}>Verified Real-Time Availability</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.92rem' }}>
                  Bookings are validated directly against live schedules and maintenance calendars to prevent
                  double bookings.
                </p>
              </div>
            </div>
            <div className="card">
              <div className="card-body">
                <Clock size={28} color="#2563eb" />
                <h3 style={{ margin: '12px 0 8px', fontSize: '1.1rem' }}>Transparent Daily Pricing</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.92rem' }}>
                  Instant rental duration and cost calculation before you confirm, with clear booking status
                  tracking.
                </p>
              </div>
            </div>
            <div className="card">
              <div className="card-body">
                <Wrench size={28} color="#2563eb" />
                <h3 style={{ margin: '12px 0 8px', fontSize: '1.1rem' }}>Lifecycle-Maintained Fleet</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.92rem' }}>
                  Every vehicle undergoes scheduled servicing and inspection, with full service tracking
                  integrated into rental eligibility.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container" style={{ paddingTop: 64 }}>
        <h2 className="page-title" style={{ textAlign: 'center', marginBottom: 32 }}>
          How It Works
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
          {[
            { step: '01', title: 'Create Account', desc: 'Register in seconds and sign in to your DriveEase portal.' },
            { step: '02', title: 'Select Your Car', desc: 'Filter vehicles by category, transmission, fuel type, and price.' },
            { step: '03', title: 'Check Dates & Book', desc: 'Pick pickup and return dates to verify live availability and cost.' },
            { step: '04', title: 'Drive with Ease', desc: 'Collect your confirmed vehicle and track your trip status anytime.' },
          ].map((item) => (
            <div key={item.step} className="card">
              <div className="card-body">
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#2563eb' }}>STEP {item.step}</span>
                <h3 style={{ margin: '8px 0', fontSize: '1.08rem' }}>{item.title}</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="container" style={{ paddingTop: 64 }}>
        <div className="card" style={{ background: '#0f172a', color: '#ffffff' }}>
          <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24, padding: 36 }}>
            <div>
              <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem' }}>Need Assistance With a Rental?</h2>
              <p style={{ margin: 0, color: '#cbd5e1', maxWidth: 520 }}>
                Our fleet operations team is ready to help with corporate bookings, extended rentals, and
                pickup coordination.
              </p>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginTop: 18, fontSize: '0.9rem', color: '#93c5fd' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Mail size={16} /> support@driveease.in
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Phone size={16} /> +91 98765 43210
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={16} /> DriveEase Fleet Center, Hyderabad, India
                </span>
              </div>
            </div>
            <Link to="/cars" className="btn btn-primary btn-lg">
              <CheckCircle2 size={18} /> Browse Fleet Now
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
