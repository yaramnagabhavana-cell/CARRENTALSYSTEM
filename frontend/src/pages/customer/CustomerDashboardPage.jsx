import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Car, CheckCircle2, Clock, History, User } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout';
import StatCard from '../../components/StatCard';
import BookingCard from '../../components/BookingCard';
import NotificationPanel from '../../components/NotificationPanel';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import { bookingApi } from '../../api/bookingApi';
import { notificationApi } from '../../api/notificationApi';
import { useAuth } from '../../context/AuthContext';

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [dashData, notifData] = await Promise.all([
        bookingApi.getCustomerDashboard(),
        notificationApi.getAll(),
      ]);
      setDashboard(dashData);
      setNotifications(notifData.slice(0, 4));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancel = async (bookingId) => {
    try {
      await bookingApi.cancel(bookingId);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkRead = async (notifId) => {
    try {
      await notificationApi.markAsRead(notifId);
      setNotifications((prev) =>
        prev.map((n) => (n.notificationId === notifId ? { ...n, readStatus: true } : n))
      );
    } catch {
      // ignore
    }
  };

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.fullName}!</h1>
          <p className="page-subtitle">Your Journey. Your Car. Your Ease.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/customer/cars" className="btn btn-primary btn-sm">
            <Car size={16} /> Browse Cars
          </Link>
          <Link to="/customer/bookings" className="btn btn-outline btn-sm">
            <CalendarCheck size={16} /> My Bookings
          </Link>
          <Link to="/customer/booking-history" className="btn btn-outline btn-sm">
            <History size={16} /> Booking History
          </Link>
          <Link to="/customer/profile" className="btn btn-outline btn-sm">
            <User size={16} /> Update Profile
          </Link>
        </div>
      </div>

      {loading && <Loading text="Loading your dashboard..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={loadData} />}
      {!loading && !error && dashboard && (
        <>
          <div className="stats-grid">
            <StatCard title="Total Bookings" value={dashboard.totalBookings} icon={CalendarCheck} accent="#2563eb" />
            <StatCard title="Upcoming Bookings" value={dashboard.upcomingBookings} icon={Clock} accent="#d97706" />
            <StatCard title="Active Rentals" value={dashboard.activeRentals} icon={Car} accent="#059669" />
            <StatCard title="Completed Rentals" value={dashboard.completedRentals} icon={CheckCircle2} accent="#0f172a" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>
                Upcoming & Active Rentals
              </h2>
              {dashboard.activeList.length === 0 && dashboard.upcomingList.length === 0 ? (
                <EmptyState
                  title="You have no bookings yet."
                  description="Browse our fleet to reserve your next vehicle."
                  action={
                    <Link to="/customer/cars" className="btn btn-primary btn-sm">
                      Browse Cars
                    </Link>
                  }
                />
              ) : (
                [...dashboard.activeList, ...dashboard.upcomingList].map((b) => (
                  <BookingCard key={b.bookingId} booking={b} onCancel={handleCancel} />
                ))
              )}

              <h2 style={{ margin: '12px 0 0', fontSize: '1.15rem', fontWeight: 700 }}>
                Recent Booking History
              </h2>
              {dashboard.recentHistory.length === 0 ? (
                <EmptyState title="No booking history yet." />
              ) : (
                dashboard.recentHistory.map((b) => <BookingCard key={`hist-${b.bookingId}`} booking={b} />)
              )}
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>Notifications</h2>
                <Link to="/customer/notifications" style={{ color: '#2563eb', fontSize: '0.88rem', fontWeight: 600 }}>
                  View All
                </Link>
              </div>
              <NotificationPanel notifications={notifications} onMarkRead={handleMarkRead} />
            </div>
          </div>
        </>
      )}
    </PortalLayout>
  );
}
