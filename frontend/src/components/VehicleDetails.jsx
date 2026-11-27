import React from 'react';
import { Calendar, Fuel, Palette, Settings2, ShieldCheck, Users } from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';

const FALLBACK_CAR_IMAGE =
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1000&q=80';

export default function VehicleDetails({ vehicle }) {
  const statusClass = `badge badge-${(vehicle.availabilityStatus || 'available').toLowerCase()}`;

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <div style={{ background: '#e2e8f0', minHeight: 300 }}>
          <img
            src={vehicle.imageUrl || FALLBACK_CAR_IMAGE}
            alt={vehicle.vehicleName}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_CAR_IMAGE;
            }}
            style={{ width: '100%', height: '100%', objectFit: 'cover', maxHeight: 420 }}
          />
        </div>

        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase' }}>
                {vehicle.category}
              </span>
              <h1 style={{ margin: '4px 0', fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
                {vehicle.vehicleName}
              </h1>
              <p style={{ margin: 0, color: '#64748b' }}>
                {vehicle.brand} &bull; {vehicle.model}
              </p>
            </div>
            <span className={statusClass}>{vehicle.availabilityStatus}</span>
          </div>

          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontWeight: 600, color: '#475569' }}>Daily Rental Rate</span>
            <div>
              <span style={{ fontSize: '1.7rem', fontWeight: 800, color: '#0f172a' }}>
                {formatINR(vehicle.dailyPrice)}
              </span>
              <span style={{ color: '#64748b', fontSize: '0.9rem' }}> / day</span>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 12,
              fontSize: '0.9rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
              <Fuel size={17} color="#2563eb" /> Fuel: <strong>{vehicle.fuelType}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
              <Settings2 size={17} color="#2563eb" /> Transmission: <strong>{vehicle.transmission}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
              <Users size={17} color="#2563eb" /> Seats: <strong>{vehicle.seatingCapacity} Passengers</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
              <Calendar size={17} color="#2563eb" /> Year: <strong>{vehicle.manufacturingYear}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
              <Palette size={17} color="#2563eb" /> Color: <strong>{vehicle.color}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
              <ShieldCheck size={17} color="#2563eb" /> Reg No: <strong>{vehicle.registrationNumber}</strong>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 6px', fontSize: '0.92rem', color: '#0f172a' }}>Vehicle Overview</h4>
            <p style={{ margin: 0, color: '#475569', fontSize: '0.93rem', lineHeight: 1.6 }}>
              {vehicle.description || 'Well-maintained fleet vehicle inspected for safety and comfort.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
