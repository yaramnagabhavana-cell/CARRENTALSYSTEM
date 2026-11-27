import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PortalLayout from '../../layouts/PortalLayout';
import MaintenanceForm from '../../components/MaintenanceForm';
import Loading from '../../components/Loading';
import { adminApi } from '../../api/adminApi';
import { maintenanceApi } from '../../api/maintenanceApi';

export default function AdminAddMaintenancePage() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getAllVehicles()
      .then(setVehicles)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      await maintenanceApi.add(payload);
      navigate('/admin/maintenance');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Schedule Vehicle Maintenance</h1>
          <p className="page-subtitle">Record servicing dates, costs, and block overlapping bookings</p>
        </div>
        <Link to="/admin/maintenance" className="btn btn-outline">
          Back to Maintenance
        </Link>
      </div>

      {loading ? (
        <Loading text="Loading fleet vehicles..." />
      ) : (
        <div className="card" style={{ maxWidth: 780 }}>
          <div className="card-body">
            {error && <div className="alert alert-error">{error}</div>}
            <MaintenanceForm
              vehicles={vehicles}
              onSubmit={handleSubmit}
              submitting={submitting}
              submitLabel="Create Maintenance Record"
            />
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
