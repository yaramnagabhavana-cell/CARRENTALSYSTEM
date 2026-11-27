import React from 'react';
import { Bell, Check } from 'lucide-react';
import EmptyState from './EmptyState';

export default function NotificationPanel({ notifications = [], onMarkRead, onMarkAllRead }) {
  if (!notifications || notifications.length === 0) {
    return (
      <EmptyState
        title="No notifications yet"
        description="Updates about your bookings, pickups, and account activity will appear here."
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {onMarkAllRead && notifications.some((n) => !n.readStatus) && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" onClick={onMarkAllRead} className="btn btn-outline btn-sm">
            <Check size={15} /> Mark All as Read
          </button>
        </div>
      )}

      {notifications.map((n) => (
        <div
          key={n.notificationId}
          className="card"
          style={{
            borderLeft: n.readStatus ? '1px solid #e2e8f0' : '4px solid #2563eb',
            background: n.readStatus ? '#ffffff' : '#f8fafc',
          }}
        >
          <div
            className="card-body"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}
          >
            <div style={{ display: 'flex', gap: 12 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: n.readStatus ? '#f1f5f9' : '#dbeafe',
                  color: n.readStatus ? '#64748b' : '#2563eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Bell size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.96rem' }}>{n.title}</div>
                <p style={{ margin: '4px 0 6px', color: '#475569', fontSize: '0.9rem' }}>{n.message}</p>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  {new Date(n.createdAt).toLocaleString()} &bull; {n.notificationType}
                </div>
              </div>
            </div>

            {!n.readStatus && onMarkRead && (
              <button
                type="button"
                onClick={() => onMarkRead(n.notificationId)}
                className="btn btn-outline btn-sm"
              >
                Mark Read
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
