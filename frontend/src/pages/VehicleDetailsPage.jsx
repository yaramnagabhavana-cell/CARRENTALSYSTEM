import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import VehicleDetails from '../components/VehicleDetails';
import BookingForm from '../components/BookingForm';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import { vehicleApi } from '../api/vehicleApi';

export default function VehicleDetailsPage() {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadVehicle = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await vehicleApi.getById(id);
      setVehicle(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicle();
  }, [id]);

  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: 28 }}>
        <Link to="/cars" className="btn btn-outline btn-sm" style={{ marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back to Browse Cars
        </Link>

        {loading && <Loading text="Loading vehicle details..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={loadVehicle} />}
        {!loading && !error && vehicle && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <VehicleDetails vehicle={vehicle} />
            <BookingForm vehicle={vehicle} />
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
