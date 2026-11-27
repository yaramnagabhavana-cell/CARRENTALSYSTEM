import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { adminApi } from '../../api/adminApi';
import { vehicleApi } from '../../api/vehicleApi';
import { formatINR } from '../../utils/formatCurrency';

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [vehiclesData, categoriesData] = await Promise.all([
        adminApi.getAllVehicles(),
        vehicleApi.getCategories(),
      ]);
      setVehicles(vehiclesData);
      setCategories(categoriesData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id, status) => {
    setError('');
    setMessage('');
    try {
      await vehicleApi.updateVehicleStatus(id, status);
      setMessage('Vehicle availability status updated.');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeactivateOrDelete = async (id) => {
    if (!window.confirm('Proceed to delete or deactivate this vehicle?')) return;
    setError('');
    setMessage('');
    try {
      const res = await vehicleApi.deleteVehicle(id);
      setMessage(res.message);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await vehicleApi.addCategory({ name: newCategory.trim(), description: `${newCategory.trim()} vehicles` });
      setNewCategory('');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = vehicles.filter((v) => {
    const matchesSearch =
      !search.trim() ||
      v.vehicleName.toLowerCase().includes(search.toLowerCase()) ||
      v.registrationNumber.toLowerCase().includes(search.toLowerCase()) ||
      v.brand.toLowerCase().includes(search.toLowerCase());
    const matchesCat = !categoryFilter || v.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const columns = [
    {
      key: 'vehicleName',
      label: 'Vehicle',
      render: (v) => (
        <div>
          <div style={{ fontWeight: 700 }}>{v.vehicleName}</div>
          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
            {v.brand} &bull; {v.model} ({v.manufacturingYear})
          </div>
        </div>
      ),
    },
    { key: 'registrationNumber', label: 'Registration Number' },
    { key: 'category', label: 'Category' },
    {
      key: 'dailyPrice',
      label: 'Daily Price',
      render: (v) => <strong>{formatINR(v.dailyPrice)}</strong>,
    },
    {
      key: 'availabilityStatus',
      label: 'Status',
      render: (v) => (
        <select
          className="form-control"
          style={{ width: 145, padding: '6px 8px', fontSize: '0.82rem' }}
          value={v.availabilityStatus}
          onChange={(e) => handleStatusChange(v.vehicleId, e.target.value)}
        >
          <option value="AVAILABLE">AVAILABLE</option>
          <option value="BOOKED">BOOKED</option>
          <option value="RENTED">RENTED</option>
          <option value="MAINTENANCE">MAINTENANCE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (v) => (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Link to={`/cars/${v.vehicleId}`} className="btn btn-outline btn-sm">
            View
          </Link>
          <Link to={`/admin/vehicles/edit/${v.vehicleId}`} className="btn btn-outline btn-sm">
            Edit
          </Link>
          <Link to={`/admin/vehicle-history?vehicleId=${v.vehicleId}`} className="btn btn-outline btn-sm">
            History
          </Link>
          <button
            type="button"
            onClick={() => handleDeactivateOrDelete(v.vehicleId)}
            className="btn btn-danger btn-sm"
          >
            Deactivate
          </button>
        </div>
      ),
    },
  ];

  return (
    <PortalLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vehicle Management</h1>
          <p className="page-subtitle">Add, update, categorize, and monitor fleet availability</p>
        </div>
        <Link to="/admin/vehicles/add" className="btn btn-primary">
          <Plus size={17} /> Add Vehicle
        </Link>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <ErrorMessage message={error} onRetry={loadData} />}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search size={17} color="#64748b" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: 36 }}
              placeholder="Search by vehicle name, brand, or registration..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-control"
            style={{ width: 190 }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.categoryId} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="form-control"
              style={{ width: 170 }}
              placeholder="New category name"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <button type="submit" className="btn btn-outline btn-sm">
              Add Category
            </button>
          </form>
        </div>
      </div>

      {loading ? (
        <Loading text="Loading fleet vehicles..." />
      ) : (
        <DataTable columns={columns} rows={filtered} emptyTitle="No vehicles found." />
      )}
    </PortalLayout>
  );
}
