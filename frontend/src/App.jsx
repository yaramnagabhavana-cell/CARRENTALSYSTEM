import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BrowseCarsPage from './pages/BrowseCarsPage';
import VehicleDetailsPage from './pages/VehicleDetailsPage';

import CustomerDashboardPage from './pages/customer/CustomerDashboardPage';
import CustomerProfilePage from './pages/customer/CustomerProfilePage';
import CustomerBookingsPage from './pages/customer/CustomerBookingsPage';
import BookingDetailsPage from './pages/customer/BookingDetailsPage';
import CustomerNotificationsPage from './pages/customer/CustomerNotificationsPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminVehiclesPage from './pages/admin/AdminVehiclesPage';
import AdminVehicleFormPage from './pages/admin/AdminVehicleFormPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminMaintenancePage from './pages/admin/AdminMaintenancePage';
import AdminAddMaintenancePage from './pages/admin/AdminAddMaintenancePage';
import AdminVehicleHistoryPage from './pages/admin/AdminVehicleHistoryPage';
import AdminStatisticsPage from './pages/admin/AdminStatisticsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Login-first gate: unauthenticated users are directed to /login before entering the site */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Authenticated Website Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cars"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                <BrowseCarsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cars/:id"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                <VehicleDetailsPage />
              </ProtectedRoute>
            }
          />

          {/* Customer Routes */}
          <Route
            path="/customer/dashboard"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/profile"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/cars"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <BrowseCarsPage inPortal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/bookings"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/bookings/:id"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <BookingDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/booking-history"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerBookingsPage historyOnly />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/notifications"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerNotificationsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/vehicles"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminVehiclesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/vehicles/add"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminVehicleFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/vehicles/edit/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminVehicleFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminCustomersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/maintenance"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminMaintenancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/maintenance/add"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminAddMaintenancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/vehicle-history"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminVehicleHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/statistics"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminStatisticsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
