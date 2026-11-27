import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No records found', description, action }) {
  return (
    <div
      className="card"
      style={{
        padding: '44px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: '#f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#64748b',
        }}
      >
        <Inbox size={24} />
      </div>
      <h3 style={{ margin: '6px 0 0', fontSize: '1.08rem', color: '#0f172a' }}>{title}</h3>
      {description && <p style={{ margin: 0, color: '#64748b', maxWidth: 420 }}>{description}</p>}
      {action && <div style={{ marginTop: 10 }}>{action}</div>}
    </div>
  );
}
