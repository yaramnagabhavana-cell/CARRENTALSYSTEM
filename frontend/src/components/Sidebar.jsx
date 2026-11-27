import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  CalendarCheck,
  History,
  User,
  Bell,
  Users,
  Wrench,
  BarChart3,
  PlusCircle,
} from 'lucide-react';

export default function Sidebar({ role }) {
  const customerLinks = [
    { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/customer/cars', label: 'Browse Cars', icon: Car },
    { to: '/customer/bookings', label: 'My Bookings', icon: CalendarCheck },
    { to: '/customer/booking-history', label: 'Booking History', icon: History },
    { to: '/customer/notifications', label: 'Notifications', icon: Bell },
    { to: '/customer/profile', label: 'My Profile', icon: User },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/vehicles', label: 'Vehicles', icon: Car },
    { to: '/admin/vehicles/add', label: 'Add Vehicle', icon: PlusCircle },
    { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/maintenance', label: 'Maintenance', icon: Wrench },
    { to: '/admin/vehicle-history', label: 'Vehicle Lifecycle', icon: History },
    { to: '/admin/statistics', label: 'Statistics', icon: BarChart3 },
  ];

  const links = role === 'ADMIN' ? adminLinks : customerLinks;

  return (
    <aside className="sidebar">
      <div className="sidebar-heading">{role === 'ADMIN' ? 'Fleet Admin' : 'Customer Portal'}</div>
      {links.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/admin/vehicles' || item.to === '/admin/maintenance'}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </aside>
  );
}
