import React, { useEffect, useState } from 'react';
import PortalLayout from '../../layouts/PortalLayout';
import DataTable from '../../components/DataTable';
import BookingStatus from '../../components/BookingStatus';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { adminApi } from '../../api/adminApi';
import { formatINR } from '../../utils/formatCurrency';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [bookingsByCustomer, setBookingsByCustomer] = useState({});
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerBookings, setCustomerBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [custData, allBookings] = await Promise.all([
        adminApi.getCustomers(),
        adminApi.getAllBookings(),
      ]);
      const counts = {};
      allBookings.forEach((b) => {
        counts[b.customerId] = (counts[b.customerId] || 0) + 1;
      });
      setCustomers(custData);
      setBookingsByCustomer(counts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleStatus = async (c) => {
    const nextStatus = c.accountStatus === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE';
    try {
      await adminApi.updateCustomerStatus(c.userId, nextStatus);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleViewDetails = async (c) => {
    setSelectedCustomer(c);
    try {
      const list = await adminApi.getCustomerBookings(c.userId);
      setCustomerBookings(list);
    } catch {
      setCustomerBookings([]);
    }
  };

  const columns = [
    { key: 'fullName', label: 'Customer Name', render: (c) => <strong>{c.fullName}</strong> },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'totalBookings',
      label: 'Total Bookings',
      render: (c) => bookingsByCustomer[c.userId] || 0,
    },
    {
      key: 'accountStatus',
      label: 'Account Status',
      render: (c) => (
        <span className={`badge badge-${c.accountStatus.toLowerCase()}`}>{c.accountStatus}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (c) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={() => handleViewDetails(c)} className="btn btn-outline btn-sm">
            View Details
          </button>
          <button
            type="button"
            onClick={() => handleToggleStatus(c)}
            className={`btn btn-sm ${c.accountStatus === 'ACTIVE' ? 'btn-danger' : 'btn-success'}`}
          >
            {c.accountStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customer Management</h1>
          <p className="page-subtitle">View registered customers, rental history, and account status</p>
        </div>
      </div>

      {loading && <Loading text="Loading customers..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={loadData} />}
      {!loading && !error && (
        <DataTable columns={columns} rows={customers} emptyTitle="No registered customers yet." />
      )}

      {selectedCustomer && (
        <div className="modal-backdrop" onClick={() => setSelectedCustomer(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-body">
              <h3 style={{ margin: '0 0 12px' }}>{selectedCustomer.fullName}</h3>
              <p style={{ margin: '0 0 6px', color: '#475569' }}>Email: {selectedCustomer.email}</p>
              <p style={{ margin: '0 0 6px', color: '#475569' }}>Phone: {selectedCustomer.phone}</p>
              <p style={{ margin: '0 0 16px', color: '#475569' }}>Address: {selectedCustomer.address}</p>

              <h4 style={{ margin: '0 0 10px' }}>Booking History ({customerBookings.length})</h4>
              {customerBookings.length === 0 ? (
                <p style={{ color: '#64748b', margin: 0 }}>No bookings found for this customer.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {customerBookings.map((b) => (
                    <div
                      key={b.bookingId}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: 10,
                        background: '#f8fafc',
                        borderRadius: 8,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600 }}>{b.bookingReference} &bull; {b.vehicleName}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {formatINR(b.totalAmount)}
                        </div>
                      </div>
                      <BookingStatus status={b.bookingStatus} />
                    </div>
                  ))}
                </div>
              )}

              <div style={{ marginTop: 18, textAlign: 'right' }}>
                <button type="button" onClick={() => setSelectedCustomer(null)} className="btn btn-outline btn-sm">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
