import React, { useState } from 'react';

export default function MaintenanceForm({ vehicles = [], initialData, onSubmit, submitting, submitLabel = 'Save Record' }) {
  const [form, setForm] = useState({
    vehicleId: initialData?.vehicleId || (vehicles[0]?.vehicleId ?? ''),
    maintenanceType: initialData?.maintenanceType || 'Scheduled Servicing',
    description: initialData?.description || '',
    startDate: initialData?.startDate || new Date().toISOString().split('T')[0],
    expectedCompletionDate: initialData?.expectedCompletionDate || new Date().toISOString().split('T')[0],
    actualCompletionDate: initialData?.actualCompletionDate || '',
    maintenanceCost: initialData?.maintenanceCost ?? '0',
    maintenanceStatus: initialData?.maintenanceStatus || 'IN_PROGRESS',
    remarks: initialData?.remarks || '',
  });

  const handleChange = (field, val) => {
    setForm((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      vehicleId: Number(form.vehicleId),
      maintenanceCost: Number(form.maintenanceCost || 0),
      actualCompletionDate: form.actualCompletionDate || null,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Vehicle</label>
          <select
            className="form-control"
            value={form.vehicleId}
            onChange={(e) => handleChange('vehicleId', e.target.value)}
            disabled={Boolean(initialData?.vehicleId)}
            required
          >
            <option value="">Select Vehicle</option>
            {vehicles.map((v) => (
              <option key={v.vehicleId} value={v.vehicleId}>
                {v.vehicleName} ({v.registrationNumber})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Maintenance Type</label>
          <select
            className="form-control"
            value={form.maintenanceType}
            onChange={(e) => handleChange('maintenanceType', e.target.value)}
            required
          >
            <option value="Scheduled Servicing">Scheduled Servicing</option>
            <option value="Oil & Filter Change">Oil & Filter Change</option>
            <option value="Brake Inspection">Brake Inspection</option>
            <option value="Tire Replacement">Tire Replacement</option>
            <option value="Engine Diagnostics">Engine Diagnostics</option>
            <option value="Body & Paint Repair">Body & Paint Repair</option>
            <option value="Battery & Electrical">Battery & Electrical</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Start Date</label>
          <input
            type="date"
            className="form-control"
            value={form.startDate}
            onChange={(e) => handleChange('startDate', e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Expected Completion Date</label>
          <input
            type="date"
            className="form-control"
            value={form.expectedCompletionDate}
            min={form.startDate}
            onChange={(e) => handleChange('expectedCompletionDate', e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Maintenance Cost ($)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="form-control"
            value={form.maintenanceCost}
            onChange={(e) => handleChange('maintenanceCost', e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Status</label>
          <select
            className="form-control"
            value={form.maintenanceStatus}
            onChange={(e) => handleChange('maintenanceStatus', e.target.value)}
            required
          >
            <option value="SCHEDULED">SCHEDULED</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          rows={3}
          className="form-control"
          placeholder="Describe maintenance tasks or issue details..."
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">Remarks (Optional)</label>
        <input
          type="text"
          className="form-control"
          placeholder="Service center notes or technician comments"
          value={form.remarks}
          onChange={(e) => handleChange('remarks', e.target.value)}
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
