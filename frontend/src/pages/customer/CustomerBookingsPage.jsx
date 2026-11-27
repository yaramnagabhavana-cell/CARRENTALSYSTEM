import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PortalLayout from '../../layouts/PortalLayout';
import DataTable from '../../components/DataTable';
import BookingStatus from '../../components/BookingStatus';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { bookingApi } from '../../api/bookingApi';
import { formatINR } from '../../utils/formatCurrency';

export default function CustomerBookingsPage({ historyOnly = false }) {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingApi.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingApi.cancel(id);
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = bookings.filter((b) => {
    if (historyOnly) {
      const isPast = ['COMPLETED', 'CANCELLED', 'REJECTED'].includes(b.bookingStatus);
      if (statusFilter === 'ALL') return isPast || true;
    }
    if (statusFilter !== 'ALL') {
      return b.bookingStatus === statusFilter;
    }
    return true;
  });

  const columns = [
    {
      key: 'bookingReference',
      label: 'Booking Reference',
      render: (b) => <strong style={{ color: '#2563eb' }}>{b.bookingReference}</strong>,
    },
    {
      key: 'vehicleName',
      label: 'Vehicle',
      render: (b) => (
        <div>
          <div style={{ fontWeight: 600 }}>{b.vehicleName}</div>
          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{b.vehicleRegistrationNumber}</div>
        </div>
      ),
    },
    {
      key: 'pickupDateTime',
      label: 'Pickup Date',
      render: (b) => new Date(b.pickupDateTime).toLocaleString(),
    },
    {
      key: 'returnDateTime',
      label: 'Return Date',
      render: (b) => new Date(b.returnDateTime).toLocaleString(),
    },
    {
      key: 'totalAmount',
      label: 'Amount',
      render: (b) => <strong>{formatINR(b.totalAmount)}</strong>,
    },
    {
      key: 'bookingStatus',
      label: 'Status',
      render: (b) => <BookingStatus status={b.bookingStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (b) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to={`/customer/bookings/${b.bookingId}`} className="btn btn-outline btn-sm">
            Details
          </Link>
          {(b.bookingStatus === 'PENDING' || b.bookingStatus === 'CONFIRMED') && (
            <button type="button" onClick={() => handleCancel(b.bookingId)} className="btn btn-danger btn-sm">
              Cancel
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">{historyOnly ? 'Booking History' : 'My Bookings'}</h1>
          <p className="page-subtitle">Track reservation status, rental costs, and completed trips</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select
            className="form-control"
            style={{ width: 180 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
          <Link to="/customer/cars" className="btn btn-primary btn-sm">
            Book Another Car
          </Link>
        </div>
      </div>

      {loading && <Loading text="Loading bookings..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={loadBookings} />}
      {!loading && !error && (
        <DataTable
          columns={columns}
          rows={filtered}
          emptyTitle="You have no bookings yet."
          emptyDescription="Explore available vehicles to create your first DriveEase reservation."
        />
      )}
    </PortalLayout>
  );
}
