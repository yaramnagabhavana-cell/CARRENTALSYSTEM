import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout';
import BookingStatus from '../../components/BookingStatus';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { bookingApi } from '../../api/bookingApi';
import { formatINR } from '../../utils/formatCurrency';

export default function BookingDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const justCreated = Boolean(location.state?.justCreated);

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!location.state?.booking);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const loadBooking = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingApi.getById(id);
      setBooking(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooking();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this booking?')) return;
    setCancelling(true);
    setError('');
    try {
      const updated = await bookingApi.cancel(booking.bookingId);
      setBooking(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <PortalLayout>
      {loading && <Loading text="Loading booking details..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={loadBooking} />}
      {!loading && booking && (
        <div style={{ maxWidth: 760 }}>
          {justCreated && (
            <div className="alert alert-success" style={{ padding: 20, marginBottom: 24 }}>
              <CheckCircle2 size={26} />
              <div>
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Booking Confirmed!</h2>
                <p style={{ margin: '4px 0 0' }}>Your vehicle booking has been submitted successfully.</p>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-body" style={{ padding: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 22 }}>
                <div>
                  <div style={{ fontSize: '0.84rem', color: '#64748b' }}>Booking Reference</div>
                  <h1 style={{ margin: '2px 0 0', fontSize: '1.45rem', color: '#0f172a' }}>
                    {booking.bookingReference}
                  </h1>
                </div>
                <BookingStatus status={booking.bookingStatus} />
              </div>

              <div className="form-grid" style={{ marginBottom: 22 }}>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Vehicle Name</div>
                  <strong>{booking.vehicleName}</strong>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Registration Number</div>
                  <strong>{booking.vehicleRegistrationNumber}</strong>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Pickup Date & Time</div>
                  <strong>{new Date(booking.pickupDateTime).toLocaleString()}</strong>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Return Date & Time</div>
                  <strong>{new Date(booking.returnDateTime).toLocaleString()}</strong>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Pickup Location</div>
                  <strong>{booking.pickupLocation}</strong>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Drop-off Location</div>
                  <strong>{booking.dropoffLocation}</strong>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Rental Duration</div>
                  <strong>{booking.rentalDays} Day(s)</strong>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Daily Price</div>
                  <strong>{formatINR(booking.dailyPrice)} / day</strong>
                </div>
              </div>

              {Number(booking.additionalCharges) > 0 && (
                <div style={{ marginBottom: 12, fontSize: '0.92rem', color: '#475569' }}>
                  Additional Return Charges: <strong>{formatINR(booking.additionalCharges)}</strong>
                </div>
              )}

              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 22,
                }}
              >
                <span style={{ fontWeight: 700, color: '#334155' }}>Total Rental Cost</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>
                  {formatINR(booking.totalAmount)}
                </span>
              </div>

              {booking.adminRemarks && (
                <div className="alert alert-info">
                  <strong>Fleet Remarks:</strong> {booking.adminRemarks}
                </div>
              )}

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/customer/bookings" className="btn btn-primary">
                  View My Bookings
                </Link>
                <Link to="/" className="btn btn-outline">
                  Back to Home
                </Link>
                {(booking.bookingStatus === 'PENDING' || booking.bookingStatus === 'CONFIRMED') && (
                  <button type="button" onClick={handleCancel} className="btn btn-danger" disabled={cancelling}>
                    {cancelling ? 'Cancelling...' : 'Cancel Booking'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
