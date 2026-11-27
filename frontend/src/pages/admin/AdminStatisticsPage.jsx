import React, { useEffect, useState } from 'react';
import { CalendarCheck, Car, DollarSign, Wrench } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout';
import StatCard from '../../components/StatCard';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { adminApi } from '../../api/adminApi';
import { formatINR } from '../../utils/formatCurrency';

export default function AdminStatisticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getStatistics();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Fleet & Rental Statistics</h1>
          <p className="page-subtitle">Live metrics calculated directly from database records</p>
        </div>
      </div>

      {loading && <Loading text="Loading statistics..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={loadStats} />}
      {!loading && !error && stats && (
        <>
          <div className="stats-grid">
            <StatCard
              title="Total Revenue"
              value={formatINR(stats.totalRevenue)}
              icon={DollarSign}
              accent="#059669"
            />
            <StatCard title="Completed Rentals" value={stats.completedRentals} icon={CalendarCheck} accent="#2563eb" />
            <StatCard title="Fleet Size" value={stats.totalVehicles} icon={Car} accent="#0f172a" />
            <StatCard
              title="Total Maintenance Spend"
              value={formatINR(stats.maintenanceSummary?.totalMaintenanceCost)}
              icon={Wrench}
              accent="#dc2626"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            <div className="card">
              <div className="card-body">
                <h3 style={{ margin: '0 0 14px' }}>Booking Status Breakdown</h3>
                {Object.entries(stats.bookingStatusDistribution || {}).map(([status, count]) => (
                  <div
                    key={status}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{status}</span>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <h3 style={{ margin: '0 0 14px' }}>Fleet Categories</h3>
                {Object.entries(stats.categoryDistribution || {}).map(([cat, count]) => (
                  <div
                    key={cat}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{cat}</span>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </PortalLayout>
  );
}
