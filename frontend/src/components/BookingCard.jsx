import React from 'react';
import { Link } from 'react-router-dom';
import BookingStatus from './BookingStatus';
import { formatINR } from '../utils/formatCurrency';

export default function BookingCard({ booking, onCancel }) {
  const canCancel = booking.bookingStatus === 'PENDING' || booking.bookingStatus === 'CONFIRMED';

  return (
    <div className="card">
      <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: '#2563eb', fontSize: '0.9rem' }}>
              {booking.bookingReference}
            </span>
            <BookingStatus status={booking.bookingStatus} />
          </div>
          <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a' }}>{booking.vehicleName}</h4>
          <div style={{ fontSize: '0.88rem', color: '#475569' }}>
            Pickup: {new Date(booking.pickupDateTime).toLocaleString()} &rarr; Return:{' '}
            {new Date(booking.returnDateTime).toLocaleString()}
          </div>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
            {booking.pickupLocation} &bull; {booking.rentalDays} day(s)
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Total Cost</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
              {formatINR(booking.totalAmount)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to={`/customer/bookings/${booking.bookingId}`} className="btn btn-outline btn-sm">
              View Details
            </Link>
            {canCancel && onCancel && (
              <button type="button" onClick={() => onCancel(booking.bookingId)} className="btn btn-danger btn-sm">
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
