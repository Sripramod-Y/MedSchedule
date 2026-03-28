import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navLinks = {
  patient: [
    { to: '/patient', label: '🏠 Dashboard' },
    { to: '/patient/book', label: '📅 Book Appointment' },
    { to: '/patient/appointments', label: '📋 My Appointments' },
  ],
  doctor: [
    { to: '/doctor', label: '🏠 Dashboard' },
    { to: '/doctor/appointments', label: '📋 Appointments' },
    { to: '/doctor/profile', label: '👤 My Profile' },
  ],
  admin: [
    { to: '/admin', label: '🏠 Dashboard' },
    { to: '/admin/users', label: '👥 Users' },
    { to: '/admin/appointments', label: '📋 Appointments' },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const links = user ? navLinks[user.role] || [] : [];

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav style={{
      background: 'var(--primary)', color: '#fff', padding: '0 24px',
      height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      boxShadow: '0 2px 12px rgba(15,76,129,0.3)', position: 'sticky', top: 0, zIndex: 100
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#fff' }}>
        <span style={{ fontSize: '1.5rem' }}>🏥</span>
        <span style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', fontWeight: 700 }}>MediBook</span>
      </Link>

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {links.map(link => (
            <Link key={link.to} to={link.to} style={{
              color: location.pathname === link.to ? 'var(--accent-light)' : 'rgba(255,255,255,0.85)',
              padding: '6px 12px', borderRadius: 8, fontSize: '0.88rem', fontWeight: 500,
              background: location.pathname === link.to ? 'rgba(0,180,216,0.15)' : 'transparent',
              transition: 'all 0.2s'
            }}>
              {link.label}
            </Link>
          ))}
          <div style={{ marginLeft: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '0.82rem', opacity: 0.7 }}>
              {user.name} · <span style={{ textTransform: 'capitalize', color: 'var(--accent-light)' }}>{user.role}</span>
            </span>
            <button onClick={handleLogout} className="btn btn-sm" style={{
              background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)'
            }}>Logout</button>
          </div>
        </div>
      )}
    </nav>
  );
}
