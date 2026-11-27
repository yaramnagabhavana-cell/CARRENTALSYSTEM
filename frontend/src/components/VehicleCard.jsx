import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Fuel, Settings2 } from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';

const FALLBACK_CAR_IMAGE =
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=80';

export default function VehicleCard({ vehicle, basePath = '/cars' }) {
  const statusClass = `badge badge-${(vehicle.availabilityStatus || 'available').toLowerCase()}`;
  const canBook = vehicle.availabilityStatus !== 'MAINTENANCE' && vehicle.availabilityStatus !== 'INACTIVE';

  return (
    <div className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', height: 190, background: '#e2e8f0' }}>
        <img
          src={vehicle.imageUrl || FALLBACK_CAR_IMAGE}
          alt={vehicle.vehicleName}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_CAR_IMAGE;
          }}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <span
          className={statusClass}
          style={{ position: 'absolute', top: 12, right: 12, boxShadow: '0 2px 6px rgba(0,0,0,0.15)' }}
        >
          {vehicle.availabilityStatus}
        </span>
      </div>

      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 10 }}>
        <div>
          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase' }}>
            {vehicle.category}
          </span>
          <h3 style={{ margin: '2px 0', fontSize: '1.12rem', fontWeight: 700, color: '#0f172a' }}>
            {vehicle.vehicleName}
          </h3>
          <div style={{ fontSize: '0.86rem', color: '#64748b' }}>
            {vehicle.brand} &bull; {vehicle.model} ({vehicle.manufacturingYear})
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 14,
            flexWrap: 'wrap',
            fontSize: '0.83rem',
            color: '#475569',
            padding: '10px 0',
            borderTop: '1px solid #f1f5f9',
            borderBottom: '1px solid #f1f5f9',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Fuel size={15} /> {vehicle.fuelType}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Settings2 size={15} /> {vehicle.transmission}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Users size={15} /> {vehicle.seatingCapacity} Seats
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 'auto',
            paddingTop: 4,
            gap: 10,
          }}
        >
          <div>
            <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
              {formatINR(vehicle.dailyPrice)}
            </span>
            <span style={{ fontSize: '0.82rem', color: '#64748b' }}> / day</span>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <Link to={`${basePath}/${vehicle.vehicleId}`} className="btn btn-outline btn-sm">
              View Details
            </Link>
            {canBook && (
              <Link to={`/cars/${vehicle.vehicleId}?book=true`} className="btn btn-primary btn-sm">
                Book Now
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
