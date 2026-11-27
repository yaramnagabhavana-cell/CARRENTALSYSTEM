import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import { bookingApi } from '../api/bookingApi';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatCurrency';

export default function BookingForm({ vehicle }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('10:00');
  const [returnDate, setReturnDate] = useState('');
  const [returnTime, setReturnTime] = useState('10:00');
  const [pickupLocation, setPickupLocation] = useState('DriveEase Hub, Hyderabad');
  const [dropoffLocation, setDropoffLocation] = useState('DriveEase Hub, Hyderabad');

  const [availability, setAvailability] = useState(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const pickupDateTime = pickupDate && pickupTime ? `${pickupDate}T${pickupTime}:00` : '';
  const returnDateTime = returnDate && returnTime ? `${returnDate}T${returnTime}:00` : '';

  useEffect(() => {
    setAvailability(null);
    setError('');
  }, [pickupDate, pickupTime, returnDate, returnTime]);

  const handleCheckAvailability = async () => {
    setError('');
    if (!pickupDate || !returnDate) {
      setError('Please select both pickup and return dates.');
      return;
    }
    if (new Date(returnDateTime) <= new Date(pickupDateTime)) {
      setError('Return date must be after pickup date.');
      return;
    }

    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/cars/${vehicle.vehicleId}` } });
      return;
    }

    setChecking(true);
    try {
      const data = await bookingApi.checkAvailability(vehicle.vehicleId, pickupDateTime, returnDateTime);
      setAvailability(data);
      if (!data.available && data.reason) {
        setError(data.reason);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setChecking(false);
    }
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/cars/${vehicle.vehicleId}` } });
      return;
    }
    if (!pickupDate || !returnDate) {
      setError('Please select pickup and return dates.');
      return;
    }
    if (new Date(returnDateTime) <= new Date(pickupDateTime)) {
      setError('Return date must be after pickup date.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await bookingApi.create({
        vehicleId: vehicle.vehicleId,
        pickupDateTime,
        returnDateTime,
        pickupLocation,
        dropoffLocation,
      });
      navigate(`/customer/bookings/${booking.bookingId}`, {
        state: { justCreated: true, booking },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const disabledForStatus =
    vehicle.availabilityStatus === 'MAINTENANCE' || vehicle.availabilityStatus === 'INACTIVE';

  return (
    <div className="card" id="book-vehicle-form">
      <div className="card-body">
        <h3 style={{ margin: '0 0 6px', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
          Book Your Vehicle
        </h3>
        <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: '0.9rem' }}>
          Select your rental schedule to verify live availability and pricing.
        </p>

        {disabledForStatus && (
          <div className="alert alert-error">
            <AlertTriangle size={18} />
            <span>
              {vehicle.availabilityStatus === 'MAINTENANCE'
                ? 'Vehicle is currently under maintenance and cannot be booked.'
                : 'This vehicle is currently inactive.'}
            </span>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleConfirmBooking}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Pickup Date</label>
              <input
                type="date"
                className="form-control"
                value={pickupDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setPickupDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Pickup Time</label>
              <input
                type="time"
                className="form-control"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Return Date</label>
              <input
                type="date"
                className="form-control"
                value={returnDate}
                min={pickupDate || new Date().toISOString().split('T')[0]}
                onChange={(e) => setReturnDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Return Time</label>
              <input
                type="time"
                className="form-control"
                value={returnTime}
                onChange={(e) => setReturnTime(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Pickup Location</label>
              <input
                type="text"
                className="form-control"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Drop-off Location</label>
              <input
                type="text"
                className="form-control"
                value={dropoffLocation}
                onChange={(e) => setDropoffLocation(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
            <button
              type="button"
              onClick={handleCheckAvailability}
              className="btn btn-outline"
              disabled={checking || disabledForStatus}
            >
              {checking ? 'Checking Availability...' : 'Check Availability & Calculate Price'}
            </button>
          </div>

          {availability && (
            <div
              style={{
                background: availability.available ? '#ecfdf5' : '#fef2f2',
                border: `1px solid ${availability.available ? '#a7f3d0' : '#fecaca'}`,
                borderRadius: 10,
                padding: 16,
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontWeight: 700,
                  color: availability.available ? '#059669' : '#dc2626',
                  marginBottom: 10,
                }}
              >
                <CheckCircle2 size={18} />
                <span>
                  {availability.available
                    ? 'Vehicle is available for your selected dates!'
                    : availability.reason || 'Vehicle is not available for the selected dates.'}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, fontSize: '0.9rem' }}>
                <div>
                  <div style={{ color: '#64748b' }}>Daily Price</div>
                  <strong>{formatINR(availability.dailyPrice)}</strong>
                </div>
                <div>
                  <div style={{ color: '#64748b' }}>Rental Duration</div>
                  <strong>{availability.rentalDays} Day(s)</strong>
                </div>
                <div>
                  <div style={{ color: '#64748b' }}>Total Rental Cost</div>
                  <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>
                    {formatINR(availability.totalAmount)}
                  </strong>
                </div>
              </div>
            </div>
          )}

          {isAdmin ? (
            <div className="alert alert-info">
              Administrator accounts manage bookings from the Admin Portal. Sign in with a customer account to
              place bookings.
            </div>
          ) : (
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={submitting || disabledForStatus}
            >
              <CalendarCheck size={18} />
              {submitting ? 'Confirming Booking...' : 'Confirm Booking'}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
