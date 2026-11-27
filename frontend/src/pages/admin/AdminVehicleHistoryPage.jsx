import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Car, DollarSign, History, Wrench } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout';
import StatCard from '../../components/StatCard';
import DataTable from '../../components/DataTable';
import BookingStatus from '../../components/BookingStatus';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { adminApi } from '../../api/adminApi';

export default function AdminVehicleHistoryPage() {
  const [searchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState(searchParams.get('vehicleId') || '');
  const [lifecycle, setLifecycle] = useState(null);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getAllVehicles()
      .then((list) => {
        setVehicles(list);
        if (!selectedVehicleId && list.length > 0) {
          setSelectedVehicleId(String(list[0].vehicleId));
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingVehicles(false));
  }, []);

  useEffect(() => {
    if (!selectedVehicleId) return;
    setLoadingHistory(true);
    setError('');
    adminApi
      .getVehicleLifecycle(selectedVehicleId)
      .then(setLifecycle)
      .catch((err) => setError(err.message))
      .finally(() => setLoadingHistory(false));
  }, [selectedVehicleId]);

  const rentalCols = [
    { key: 'bookingReference', label: 'Booking Ref' },
    { key: 'customerName', label: 'Customer' },
    { key: 'pickupDateTime', label: 'Pickup', render: (b) => new Date(b.pickupDateTime).toLocaleDateString() },
    { key: 'returnDateTime', label: 'Return', render: (b) => new Date(b.returnDateTime).toLocaleDateString() },
    { key: 'totalAmount', label: 'Amount', render: (b) => `$${Number(b.totalAmount).toFixed(2)}` },
    { key: 'bookingStatus', label: 'Status', render: (b) => <BookingStatus status={b.bookingStatus} /> },
  ];

  const maintenanceCols = [
    { key: 'maintenanceType', label: 'Service Type' },
    { key: 'description', label: 'Description' },
    { key: 'startDate', label: 'Start Date' },
    { key: 'expectedCompletionDate', label: 'Expected End' },
    { key: 'maintenanceCost', label: 'Cost', render: (m) => `$${Number(m.maintenanceCost).toFixed(2)}` },
    {
      key: 'maintenanceStatus',
      label: 'Status',
      render: (m) => <span className={`badge badge-${m.maintenanceStatus.toLowerCase()}`}>{m.maintenanceStatus}</span>,
    },
  ];

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vehicle Lifecycle Tracking</h1>
          <p className="page-subtitle">Inspect rental history, service logs, mileage, and total maintenance spend</p>
        </div>
        <select
          className="form-control"
          style={{ width: 290 }}
          value={selectedVehicleId}
          onChange={(e) => setSelectedVehicleId(e.target.value)}
        >
          {vehicles.map((v) => (
            <option key={v.vehicleId} value={v.vehicleId}>
              {v.vehicleName} ({v.registrationNumber})
            </option>
          ))}
        </select>
      </div>

      {loadingVehicles || loadingHistory ? (
        <Loading text="Loading vehicle lifecycle history..." />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        lifecycle && (
          <>
            <div className="card" style={{ marginBottom: 22 }}>
              <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <h2 style={{ margin: '0 0 4px', fontSize: '1.25rem' }}>{lifecycle.vehicle?.vehicleName}</h2>
                  <div style={{ color: '#64748b', fontSize: '0.9rem' }}>
                    {lifecycle.vehicle?.brand} {lifecycle.vehicle?.model} &bull; Year{' '}
                    {lifecycle.vehicle?.manufacturingYear} &bull; Reg: {lifecycle.vehicle?.registrationNumber}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Current Mileage</div>
                    <strong>{lifecycle.vehicle?.currentMileage} km</strong>
                  </div>
                  <span className={`badge badge-${(lifecycle.vehicle?.availabilityStatus || '').toLowerCase()}`}>
                    {lifecycle.vehicle?.availabilityStatus}
                  </span>
                </div>
              </div>
            </div>

            <div className="stats-grid">
              <StatCard title="Total Rentals" value={lifecycle.totalRentals} icon={History} accent="#2563eb" />
              <StatCard title="Completed Rentals" value={lifecycle.completedRentals} icon={Car} accent="#059669" />
              <StatCard
                title="Rental Revenue"
                value={`$${Number(lifecycle.totalRevenue || 0).toFixed(2)}`}
                icon={DollarSign}
                accent="#0f172a"
              />
              <StatCard
                title="Total Maintenance Cost"
                value={`$${Number(lifecycle.totalMaintenanceCost || 0).toFixed(2)}`}
                icon={Wrench}
                accent="#dc2626"
              />
            </div>

            <h3 style={{ margin: '10px 0 12px', fontSize: '1.1rem' }}>Maintenance History</h3>
            <div style={{ marginBottom: 26 }}>
              <DataTable
                columns={maintenanceCols}
                rows={lifecycle.maintenanceHistory || []}
                emptyTitle="No maintenance history for this vehicle."
              />
            </div>

            <h3 style={{ margin: '10px 0 12px', fontSize: '1.1rem' }}>Rental History</h3>
            <DataTable
              columns={rentalCols}
              rows={lifecycle.rentalHistory || []}
              emptyTitle="No rental history for this vehicle."
            />
          </>
        )
      )}
    </PortalLayout>
  );
}
