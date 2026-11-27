import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PortalLayout from '../../layouts/PortalLayout';
import Loading from '../../components/Loading';
import { vehicleApi } from '../../api/vehicleApi';

export default function AdminVehicleFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    vehicleName: '',
    brand: '',
    model: '',
    registrationNumber: '',
    category: 'Sedan',
    fuelType: 'Petrol',
    transmission: 'Automatic',
    seatingCapacity: 5,
    manufacturingYear: new Date().getFullYear(),
    color: '',
    dailyPrice: '',
    description: '',
    imageUrl: '',
    availabilityStatus: 'AVAILABLE',
    currentMileage: 0,
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    vehicleApi.getCategories().then(setCategories).catch(() => {});
    if (isEdit) {
      vehicleApi
        .getById(id)
        .then((v) => {
          setForm({
            vehicleName: v.vehicleName || '',
            brand: v.brand || '',
            model: v.model || '',
            registrationNumber: v.registrationNumber || '',
            category: v.category || 'Sedan',
            fuelType: v.fuelType || 'Petrol',
            transmission: v.transmission || 'Automatic',
            seatingCapacity: v.seatingCapacity || 5,
            manufacturingYear: v.manufacturingYear || 2024,
            color: v.color || '',
            dailyPrice: v.dailyPrice || '',
            description: v.description || '',
            imageUrl: v.imageUrl || '',
            availabilityStatus: v.availabilityStatus || 'AVAILABLE',
            currentMileage: v.currentMileage ?? 0,
          });
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        seatingCapacity: Number(form.seatingCapacity),
        manufacturingYear: Number(form.manufacturingYear),
        dailyPrice: Number(form.dailyPrice),
        currentMileage: Number(form.currentMileage || 0),
      };
      if (isEdit) {
        await vehicleApi.updateVehicle(id, payload);
      } else {
        await vehicleApi.addVehicle(payload);
      }
      navigate('/admin/vehicles');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Vehicle' : 'Add New Vehicle'}</h1>
          <p className="page-subtitle">Enter accurate vehicle specifications and daily rental pricing</p>
        </div>
        <Link to="/admin/vehicles" className="btn btn-outline">
          Back to Vehicles
        </Link>
      </div>

      {loading ? (
        <Loading text="Loading vehicle..." />
      ) : (
        <div className="card" style={{ maxWidth: 820 }}>
          <div className="card-body">
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Vehicle Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Toyota Camry Hybrid"
                    value={form.vehicleName}
                    onChange={(e) => handleChange('vehicleName', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Toyota"
                    value={form.brand}
                    onChange={(e) => handleChange('brand', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Model</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Camry"
                    value={form.model}
                    onChange={(e) => handleChange('model', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Registration Number</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. DE-01-XY-9901"
                    value={form.registrationNumber}
                    onChange={(e) => handleChange('registrationNumber', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-control"
                    value={form.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                    required
                  >
                    {categories.length > 0 ? (
                      categories.map((c) => (
                        <option key={c.categoryId} value={c.name}>
                          {c.name}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="Hatchback">Hatchback</option>
                        <option value="Sedan">Sedan</option>
                        <option value="SUV">SUV</option>
                        <option value="Luxury">Luxury</option>
                        <option value="MUV">MUV</option>
                      </>
                    )}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Fuel Type</label>
                  <select
                    className="form-control"
                    value={form.fuelType}
                    onChange={(e) => handleChange('fuelType', e.target.value)}
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Transmission</label>
                  <select
                    className="form-control"
                    value={form.transmission}
                    onChange={(e) => handleChange('transmission', e.target.value)}
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Seating Capacity</label>
                  <input
                    type="number"
                    min="2"
                    max="20"
                    className="form-control"
                    value={form.seatingCapacity}
                    onChange={(e) => handleChange('seatingCapacity', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Manufacturing Year</label>
                  <input
                    type="number"
                    min="1995"
                    max="2030"
                    className="form-control"
                    value={form.manufacturingYear}
                    onChange={(e) => handleChange('manufacturingYear', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Color</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Pearl White"
                    value={form.color}
                    onChange={(e) => handleChange('color', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Daily Rental Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className="form-control"
                    value={form.dailyPrice}
                    onChange={(e) => handleChange('dailyPrice', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Current Mileage (km)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={form.currentMileage}
                    onChange={(e) => handleChange('currentMileage', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Vehicle Image URL</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://..."
                  value={form.imageUrl}
                  onChange={(e) => handleChange('imageUrl', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  rows={3}
                  className="form-control"
                  placeholder="Key features, safety equipment, and comfort highlights..."
                  value={form.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                {saving ? 'Saving Vehicle...' : isEdit ? 'Update Vehicle' : 'Add Vehicle'}
              </button>
            </form>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
