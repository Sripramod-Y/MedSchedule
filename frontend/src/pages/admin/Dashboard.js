import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  const cards = stats ? [
    { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: '#0f4c81' },
    { label: 'Active Doctors', value: stats.totalDoctors, icon: '👨‍⚕️', color: '#00b4d8' },
    { label: 'Total Appointments', value: stats.totalAppointments, icon: '📋', color: '#16a34a' },
    { label: 'Pending Appointments', value: stats.pendingAppointments, icon: '⏳', color: '#d97706' },
  ] : [];

  return (
    <div>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of the hospital appointment system</p>
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> : (
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {cards.map(c => (
            <div key={c.label} className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2.2rem', marginBottom: 10 }}>{c.icon}</div>
              <div style={{ fontSize: '2.2rem', fontWeight: 700, color: c.color }}>{c.value}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>{c.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid-2">
        <Link to="/admin/users" className="card" style={{ display: 'block', textDecoration: 'none', transition: 'transform 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>👥</div>
          <h2 style={{ color: 'var(--primary)', marginBottom: 6 }}>Manage Users</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>View all patients, doctors, and admin accounts. Delete or manage user roles.</p>
          <div style={{ marginTop: 16 }}><span className="btn btn-primary btn-sm">Go to Users →</span></div>
        </Link>
        <Link to="/admin/appointments" className="card" style={{ display: 'block', textDecoration: 'none', transition: 'transform 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📋</div>
          <h2 style={{ color: 'var(--primary)', marginBottom: 6 }}>All Appointments</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Monitor all appointments across every doctor. Track statuses system-wide.</p>
          <div style={{ marginTop: 16 }}><span className="btn btn-primary btn-sm">View Appointments →</span></div>
        </Link>
      </div>
    </div>
  );
}
