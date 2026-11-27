import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock,
  Users,
  Wrench,
  BookmarkCheck,
} from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout';
import StatCard from '../../components/StatCard';
import BookingStatus from '../../components/BookingStatus';
import NotificationPanel from '../../components/NotificationPanel';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { adminApi } from '../../api/adminApi';
import { notificationApi } from '../../api/notificationApi';
import { formatINR } from '../../utils/formatCurrency';

function BarChartCard({ title, entries, color = '#2563eb' }) {
  const max = Math.max(1, ...entries.map(([, val]) => Number(val) || 0));
  return (
    <div className="card">
      <div className="card-body">
        <h3 style={{ margin: '0 0 16px', fontSize: '1.02rem', fontWeight: 700, color: '#0f172a' }}>
          {title}
        </h3>
        {entries.length === 0 ? (
          <p style={{ color: '#64748b', margin: 0, fontSize: '0.9rem' }}>No records yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {entries.map(([label, value]) => {
              const num = Number(value) || 0;
              const widthPct = Math.round((num / max) * 100);
              return (
                <div key={label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, color: '#334155' }}>{label}</span>
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>{num}</span>
                  </div>
                  <div style={{ height: 9, borderRadius: 999, background: '#f1f5f9', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${widthPct}%`,
                        height: '100%',
                        background: color,
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [dashData, notifData] = await Promise.all([
        adminApi.getDashboard(),
        notificationApi.getAll(),
      ]);
      setStats(dashData);
      setNotifications(notifData.slice(0, 4));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.notificationId === id ? { ...n, readStatus: true } : n))
      );
    } catch {
      // ignore
    }
  };

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Fleet Management Dashboard</h1>
          <p className="page-subtitle">Real-time operational overview across vehicles, bookings, and maintenance</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/admin/vehicles/add" className="btn btn-primary btn-sm">
            Add Vehicle
          </Link>
          <Link to="/admin/bookings" className="btn btn-outline btn-sm">
            Manage Bookings
          </Link>
          <Link to="/admin/maintenance/add" className="btn btn-outline btn-sm">
            Schedule Maintenance
          </Link>
        </div>
      </div>

      {loading && <Loading text="Loading fleet statistics..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={loadDashboard} />}
      {!loading && !error && stats && (
        <>
          <div className="stats-grid">
            <StatCard title="Total Vehicles" value={stats.totalVehicles} icon={Car} accent="#0f172a" />
            <StatCard title="Available Vehicles" value={stats.availableVehicles} icon={CheckCircle2} accent="#059669" />
            <StatCard title="Booked Vehicles" value={stats.bookedVehicles} icon={BookmarkCheck} accent="#d97706" />
            <StatCard title="Vehicles Under Maintenance" value={stats.maintenanceVehicles} icon={Wrench} accent="#dc2626" />
            <StatCard title="Total Customers" value={stats.totalCustomers} icon={Users} accent="#2563eb" />
            <StatCard title="Total Bookings" value={stats.totalBookings} icon={CalendarCheck} accent="#0f172a" />
            <StatCard title="Pending Bookings" value={stats.pendingBookings} icon={Clock} accent="#d97706" />
            <StatCard title="Active Rentals" value={stats.activeRentals} icon={Activity} accent="#2563eb" />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 18,
              marginBottom: 24,
            }}
          >
            <BarChartCard
              title="Vehicle Availability"
              color="#059669"
              entries={[
                ['Available', stats.availableVehicles],
                ['Booked', stats.bookedVehicles],
                ['Rented', stats.rentedVehicles],
                ['Maintenance', stats.maintenanceVehicles],
              ]}
            />
            <BarChartCard
              title="Vehicle Category Distribution"
              color="#2563eb"
              entries={Object.entries(stats.categoryDistribution || {})}
            />
            <BarChartCard
              title="Booking Status Distribution"
              color="#1e293b"
              entries={Object.entries(stats.bookingStatusDistribution || {})}
            />
            <BarChartCard
              title="Booking Trends (By Month)"
              color="#2563eb"
              entries={Object.entries(stats.bookingTrends || {})}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 22 }}>
            <div className="card">
              <div className="card-body">
                <h3 style={{ margin: '0 0 14px', fontSize: '1.05rem', fontWeight: 700 }}>Maintenance Summary</h3>
                <div className="form-grid">
                  <div>
                    <div style={{ color: '#64748b', fontSize: '0.84rem' }}>Scheduled</div>
                    <strong style={{ fontSize: '1.3rem' }}>{stats.maintenanceSummary?.scheduledCount ?? 0}</strong>
                  </div>
                  <div>
                    <div style={{ color: '#64748b', fontSize: '0.84rem' }}>In Progress</div>
                    <strong style={{ fontSize: '1.3rem' }}>{stats.maintenanceSummary?.inProgressCount ?? 0}</strong>
                  </div>
                  <div>
                    <div style={{ color: '#64748b', fontSize: '0.84rem' }}>Completed</div>
                    <strong style={{ fontSize: '1.3rem' }}>{stats.maintenanceSummary?.completedCount ?? 0}</strong>
                  </div>
                  <div>
                    <div style={{ color: '#64748b', fontSize: '0.84rem' }}>Total Maintenance Cost</div>
                    <strong style={{ fontSize: '1.3rem' }}>
                      {formatINR(stats.maintenanceSummary?.totalMaintenanceCost)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <h3 style={{ margin: '0 0 14px', fontSize: '1.05rem', fontWeight: 700 }}>Recent System Activity</h3>
                {(stats.recentBookings || []).length === 0 ? (
                  <p style={{ color: '#64748b', margin: 0 }}>No recent bookings yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {stats.recentBookings.map((b) => (
                      <div
                        key={b.bookingId}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingBottom: 8,
                          borderBottom: '1px solid #f1f5f9',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                            {b.bookingReference} &bull; {b.vehicleName}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            {b.customerName} &bull; {formatINR(b.totalAmount)}
                          </div>
                        </div>
                        <BookingStatus status={b.bookingStatus} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 24 }}>
            <h3 style={{ margin: '0 0 14px', fontSize: '1.05rem', fontWeight: 700 }}>Admin Notifications</h3>
            <NotificationPanel notifications={notifications} onMarkRead={handleMarkRead} />
          </div>
        </>
      )}
    </PortalLayout>
  );
}
