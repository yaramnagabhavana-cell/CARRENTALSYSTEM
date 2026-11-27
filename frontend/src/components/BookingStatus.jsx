import React from 'react';

export default function BookingStatus({ status }) {
  const normalized = (status || 'PENDING').toLowerCase();
  return <span className={`badge badge-${normalized}`}>{status}</span>;
}
