import React, { useEffect, useState } from 'react';
import PortalLayout from '../../layouts/PortalLayout';
import NotificationPanel from '../../components/NotificationPanel';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { notificationApi } from '../../api/notificationApi';

export default function CustomerNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await notificationApi.getAll();
      setNotifications(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.notificationId === id ? { ...n, readStatus: true } : n))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, readStatus: true })));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Real-time booking confirmations, rental updates, and alerts</p>
        </div>
      </div>

      {loading && <Loading text="Loading notifications..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={loadNotifications} />}
      {!loading && !error && (
        <NotificationPanel
          notifications={notifications}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
        />
      )}
    </PortalLayout>
  );
}
