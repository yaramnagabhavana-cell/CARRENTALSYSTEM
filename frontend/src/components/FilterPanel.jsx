import React from 'react';
import SearchBar from './SearchBar';

export default function FilterPanel({
  filters,
  categories = [],
  onChange,
  onApply,
  onClear,
  showDateFilter = true,
}) {
  const handleField = (field, val) => {
    onChange({ ...filters, [field]: val });
  };

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      <div className="card-body">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <SearchBar
            value={filters.q || ''}
            onChange={(val) => handleField('q', val)}
            placeholder="Search by vehicle name, brand, or model..."
          />
          <select
            className="form-control"
            style={{ width: 200 }}
            value={filters.sort || ''}
            onChange={(e) => handleField('sort', e.target.value)}
          >
            <option value="">Sort: Latest Added</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Vehicle Name (A-Z)</option>
          </select>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 12,
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select
              className="form-control"
              value={filters.category || ''}
              onChange={(e) => handleField('category', e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.categoryId || c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Fuel Type</label>
            <select
              className="form-control"
              value={filters.fuelType || ''}
              onChange={(e) => handleField('fuelType', e.target.value)}
            >
              <option value="">All Fuel Types</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Electric">Electric</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Transmission</label>
            <select
              className="form-control"
              value={filters.transmission || ''}
              onChange={(e) => handleField('transmission', e.target.value)}
            >
              <option value="">All Transmissions</option>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Min Seats</label>
            <select
              className="form-control"
              value={filters.seatingCapacity || ''}
              onChange={(e) => handleField('seatingCapacity', e.target.value)}
            >
              <option value="">Any Capacity</option>
              <option value="4">4+ Seats</option>
              <option value="5">5+ Seats</option>
              <option value="7">7+ Seats</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Min Price (₹/day)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              placeholder="e.g. 1500"
              value={filters.minPrice || ''}
              onChange={(e) => handleField('minPrice', e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Max Price (₹/day)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              placeholder="e.g. 10000"
              value={filters.maxPrice || ''}
              onChange={(e) => handleField('maxPrice', e.target.value)}
            />
          </div>
        </div>

        {showDateFilter && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 12,
              marginTop: 12,
              paddingTop: 12,
              borderTop: '1px solid #f1f5f9',
            }}
          >
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Pickup Date & Time (Check Availability)</label>
              <input
                type="datetime-local"
                className="form-control"
                value={filters.pickupDateTime || ''}
                onChange={(e) => handleField('pickupDateTime', e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Return Date & Time</label>
              <input
                type="datetime-local"
                className="form-control"
                value={filters.returnDateTime || ''}
                onChange={(e) => handleField('returnDateTime', e.target.value)}
              />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
          <button type="button" onClick={onClear} className="btn btn-outline btn-sm">
            Clear Filters
          </button>
          <button type="button" onClick={onApply} className="btn btn-primary btn-sm">
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
