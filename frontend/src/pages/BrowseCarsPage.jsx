import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PortalLayout from '../layouts/PortalLayout';
import FilterPanel from '../components/FilterPanel';
import VehicleCard from '../components/VehicleCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import { vehicleApi } from '../api/vehicleApi';

export default function BrowseCarsPage({ inPortal = false }) {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    fuelType: '',
    transmission: '',
    seatingCapacity: '',
    minPrice: '',
    maxPrice: '',
    pickupDateTime: '',
    returnDateTime: '',
    sort: '',
  });
  const [categories, setCategories] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCars = async (activeFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      if (activeFilters.pickupDateTime && activeFilters.returnDateTime) {
        if (new Date(activeFilters.returnDateTime) <= new Date(activeFilters.pickupDateTime)) {
          setError('Return date must be after pickup date.');
          setLoading(false);
          return;
        }
      }

      const params = {};
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          if ((k === 'pickupDateTime' || k === 'returnDateTime') && v.length === 16) {
            params[k] = `${v}:00`;
          } else {
            params[k] = v;
          }
        }
      });

      const hasDates = Boolean(params.pickupDateTime && params.returnDateTime);
      const data = hasDates
        ? await vehicleApi.getAvailable(params)
        : await vehicleApi.search(params);
      setVehicles(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    vehicleApi.getCategories().then(setCategories).catch(() => {});
    fetchCars(filters);
  }, []);

  const handleClear = () => {
    const reset = {
      q: '',
      category: '',
      fuelType: '',
      transmission: '',
      seatingCapacity: '',
      minPrice: '',
      maxPrice: '',
      pickupDateTime: '',
      returnDateTime: '',
      sort: '',
    };
    setFilters(reset);
    fetchCars(reset);
  };

  const content = (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse DriveEase Fleet</h1>
          <p className="page-subtitle">
            Search, filter, and check live availability across all vehicle classes
          </p>
        </div>
      </div>

      <FilterPanel
        filters={filters}
        categories={categories}
        onChange={setFilters}
        onApply={() => fetchCars(filters)}
        onClear={handleClear}
      />

      {loading && <Loading text="Loading vehicles..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={() => fetchCars(filters)} />}
      {!loading && !error && vehicles.length === 0 && (
        <EmptyState
          title="No vehicles available."
          description="Try adjusting your search keywords, filters, or rental dates."
          action={
            <button type="button" onClick={handleClear} className="btn btn-primary btn-sm">
              Reset Filters
            </button>
          }
        />
      )}
      {!loading && !error && vehicles.length > 0 && (
        <div className="vehicles-grid">
          {vehicles.map((v) => (
            <VehicleCard key={v.vehicleId} vehicle={v} />
          ))}
        </div>
      )}
    </>
  );

  if (inPortal) {
    return <PortalLayout>{content}</PortalLayout>;
  }

  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: 32 }}>
        {content}
      </div>
      <Footer />
    </div>
  );
}
