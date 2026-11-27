import React, { useEffect, useState } from 'react';
import PortalLayout from '../../layouts/PortalLayout';
import DataTable from '../../components/DataTable';
import BookingStatus from '../../components/BookingStatus';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { adminApi } from '../../api/adminApi';
import { bookingApi } from '../../api/bookingApi';
import { formatINR } from '../../utils/formatCurrency';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalBooking, setModalBooking] = useState(null);
  const [modalAction, setModalAction] = useState('');
  const [conditionText, setConditionText] = useState('Good condition, clean interior');
  const [remarks, setRemarks] = useState('');
  const [additionalCharges, setAdditionalCharges] = useState('0');
  const [updatedMileage, setUpdatedMileage] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getAllBookings();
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

  const handleQuickStatus = async (bookingId, status) => {
    setError('');
    setMessage('');
    try {
      if (status === 'CANCELLED') {
        await bookingApi.cancel(bookingId);
      } else {
        await bookingApi.updateStatus(bookingId, { status });
      }
      setMessage(`Booking updated to ${status}.`);
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  const openModal = (booking, action) => {
    setModalBooking(booking);
    setModalAction(action);
    setConditionText(action === 'ACTIVE' ? 'Clean, full fuel tank, no exterior damage' : 'Returned clean, no new damage');
    setRemarks('');
    setAdditionalCharges('0');
    setUpdatedMileage('');
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        status: modalAction,
        adminRemarks: remarks,
      };
      if (modalAction === 'ACTIVE') {
        payload.pickupCondition = conditionText;
      } else if (modalAction === 'COMPLETED') {
        payload.returnCondition = conditionText;
        payload.additionalCharges = Number(additionalCharges || 0);
        if (updatedMileage) payload.updatedMileage = Number(updatedMileage);
      }
      await bookingApi.updateStatus(modalBooking.bookingId, payload);
      setModalBooking(null);
      setMessage(modalAction === 'ACTIVE' ? 'Vehicle pickup recorded.' : 'Vehicle return completed.');
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = statusFilter === 'ALL' ? bookings : bookings.filter((b) => b.bookingStatus === statusFilter);

  const columns = [
    {
      key: 'bookingReference',
      label: 'Booking Reference',
      render: (b) => <strong style={{ color: '#2563eb' }}>{b.bookingReference}</strong>,
    },
    {
      key: 'customerName',
      label: 'Customer',
      render: (b) => (
        <div>
          <div style={{ fontWeight: 600 }}>{b.customerName}</div>
          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{b.customerEmail}</div>
        </div>
      ),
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
    { key: 'pickupDateTime', label: 'Pickup', render: (b) => new Date(b.pickupDateTime).toLocaleString() },
    { key: 'returnDateTime', label: 'Return', render: (b) => new Date(b.returnDateTime).toLocaleString() },
    {
      key: 'totalAmount',
      label: 'Amount',
      render: (b) => <strong>{formatINR(b.totalAmount)}</strong>,
    },
    { key: 'bookingStatus', label: 'Status', render: (b) => <BookingStatus status={b.bookingStatus} /> },
    {
      key: 'actions',
      label: 'Action',
      render: (b) => (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {b.bookingStatus === 'PENDING' && (
            <>
              <button type="button" onClick={() => handleQuickStatus(b.bookingId, 'CONFIRMED')} className="btn btn-success btn-sm">
                Confirm
              </button>
              <button type="button" onClick={() => handleQuickStatus(b.bookingId, 'REJECTED')} className="btn btn-danger btn-sm">
                Reject
              </button>
            </>
          )}
          {b.bookingStatus === 'CONFIRMED' && (
            <>
              <button type="button" onClick={() => openModal(b, 'ACTIVE')} className="btn btn-primary btn-sm">
                Start Rental
              </button>
              <button type="button" onClick={() => handleQuickStatus(b.bookingId, 'CANCELLED')} className="btn btn-danger btn-sm">
                Cancel
              </button>
            </>
          )}
          {b.bookingStatus === 'ACTIVE' && (
            <button type="button" onClick={() => openModal(b, 'COMPLETED')} className="btn btn-success btn-sm">
              Complete Return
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
          <h1 className="page-title">Booking & Rental Operations</h1>
          <p className="page-subtitle">Approve reservations, record vehicle pickup, and complete returns</p>
        </div>
        <select
          className="form-control"
          style={{ width: 190 }}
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
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <ErrorMessage message={error} onRetry={loadBookings} />}

      {loading ? (
        <Loading text="Loading bookings..." />
      ) : (
        <DataTable columns={columns} rows={filtered} emptyTitle="No bookings found." />
      )}

      {modalBooking && (
        <div className="modal-backdrop" onClick={() => setModalBooking(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-body">
              <h3 style={{ margin: '0 0 8px' }}>
                {modalAction === 'ACTIVE' ? 'Vehicle Pickup Check-Out' : 'Vehicle Return Check-In'}
              </h3>
              <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: '0.9rem' }}>
                {modalBooking.bookingReference} &bull; {modalBooking.vehicleName}
              </p>
              <form onSubmit={handleModalSubmit}>
                <div className="form-group">
                  <label className="form-label">
                    {modalAction === 'ACTIVE' ? 'Vehicle Condition at Pickup' : 'Vehicle Condition at Return'}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={conditionText}
                    onChange={(e) => setConditionText(e.target.value)}
                    required
                  />
                </div>

                {modalAction === 'COMPLETED' && (
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Additional Charges (₹)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="form-control"
                        value={additionalCharges}
                        onChange={(e) => setAdditionalCharges(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Updated Odometer (km)</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        placeholder="Optional"
                        value={updatedMileage}
                        onChange={(e) => setUpdatedMileage(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Admin Remarks</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Inspection notes or remarks..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="button" onClick={() => setModalBooking(null)} className="btn btn-outline">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {modalAction === 'ACTIVE' ? 'Confirm Pickup' : 'Complete Return'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
