import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, accent = '#2563eb' }) {
  return (
    <div className="card">
      <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#64748b' }}>{title}</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginTop: 6 }}>{value}</div>
          {subtitle && <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>{subtitle}</div>}
        </div>
        {Icon && (
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: `${accent}15`,
              color: accent,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon size={21} />
          </div>
        )}
      </div>
    </div>
  );
}
