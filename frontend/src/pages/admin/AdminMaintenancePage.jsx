import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { maintenanceApi } from '../../api/maintenanceApi';
import { formatINR } from '../../utils/formatCurrency';

export default function AdminMaintenancePage() {
  const [records, setRecords] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadRecords = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await maintenanceApi.getAll();
      setRecords(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleStatusUpdate = async (record, nextStatus) => {
    setError('');
    setMessage('');
    try {
      await maintenanceApi.update(record.maintenanceId, {
        vehicleId: record.vehicleId,
        maintenanceType: record.maintenanceType,
        description: record.description,
        startDate: record.startDate,
        expectedCompletionDate: record.expectedCompletionDate,
        actualCompletionDate:
          nextStatus === 'COMPLETED' ? new Date().toISOString().split('T')[0] : record.actualCompletionDate,
        maintenanceCost: record.maintenanceCost,
        maintenanceStatus: nextStatus,
        remarks: record.remarks,
      });
      setMessage(`Maintenance record updated to ${nextStatus}. Vehicle availability recalculated.`);
      loadRecords();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered =
    statusFilter === 'ALL' ? records : records.filter((r) => r.maintenanceStatus === statusFilter);

  const columns = [
    {
      key: 'vehicleName',
      label: 'Vehicle',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 700 }}>{r.vehicleName}</div>
          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{r.registrationNumber}</div>
        </div>
      ),
    },
    { key: 'maintenanceType', label: 'Maintenance Type' },
    { key: 'startDate', label: 'Start Date' },
    { key: 'expectedCompletionDate', label: 'Expected Completion' },
    {
      key: 'maintenanceCost',
      label: 'Cost',
      render: (r) => <strong>{formatINR(r.maintenanceCost)}</strong>,
    },
    {
      key: 'maintenanceStatus',
      label: 'Status',
      render: (r) => (
        <span className={`badge badge-${r.maintenanceStatus.toLowerCase()}`}>{r.maintenanceStatus}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (r) => (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {r.maintenanceStatus === 'SCHEDULED' && (
            <button
              type="button"
              onClick={() => handleStatusUpdate(r, 'IN_PROGRESS')}
              className="btn btn-primary btn-sm"
            >
              Start Service
            </button>
          )}
          {(r.maintenanceStatus === 'SCHEDULED' || r.maintenanceStatus === 'IN_PROGRESS') && (
            <>
              <button
                type="button"
                onClick={() => handleStatusUpdate(r, 'COMPLETED')}
                className="btn btn-success btn-sm"
              >
                Complete
              </button>
              <button
                type="button"
                onClick={() => handleStatusUpdate(r, 'CANCELLED')}
                className="btn btn-danger btn-sm"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vehicle Maintenance</h1>
          <p className="page-subtitle">Schedule servicing, track costs, and block vehicles during maintenance</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <select
            className="form-control"
            style={{ width: 170 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="SCHEDULED">SCHEDULED</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
          <Link to="/admin/maintenance/add" className="btn btn-primary">
            <Plus size={17} /> Add Maintenance
          </Link>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <ErrorMessage message={error} onRetry={loadRecords} />}
      {loading ? (
        <Loading text="Loading maintenance records..." />
      ) : (
        <DataTable columns={columns} rows={filtered} emptyTitle="No maintenance records yet." />
      )}
    </PortalLayout>
  );
}
