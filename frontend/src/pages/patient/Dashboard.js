import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments/me').then(r => setAppointments(r.data)).finally(() => setLoading(false));
  }, []);

  const upcoming = appointments.filter(a => new Date(a.date) >= new Date() && a.status !== 'cancelled');
  const past = appointments.filter(a => new Date(a.date) < new Date() || a.status === 'cancelled');

  const stats = [
    { label: 'Total Appointments', value: appointments.length, icon: '📋', color: '#0f4c81' },
    { label: 'Upcoming', value: upcoming.length, icon: '📅', color: '#00b4d8' },
    { label: 'Completed', value: appointments.filter(a => a.status === 'completed').length, icon: '✅', color: '#16a34a' },
    { label: 'Cancelled', value: appointments.filter(a => a.status === 'cancelled').length, icon: '❌', color: '#dc2626' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, {user.name}! 👋</h1>
        <p>Manage your health appointments from your dashboard</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 32 }}>
        {stats.map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>Upcoming Appointments</h2>
            <Link to="/patient/book" className="btn btn-accent btn-sm">+ Book New</Link>
          </div>
          {loading ? <div className="loading"><div className="spinner" /></div>
            : upcoming.length === 0 ? (
              <div className="empty-state">
                <div className="icon">🗓️</div>
                <h3>No upcoming appointments</h3>
                <p>Book one with a doctor today</p>
                <Link to="/patient/book" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>Book Now</Link>
              </div>
            ) : upcoming.slice(0, 5).map(a => (
              <div key={a._id} style={{ padding: '14px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Dr. {a.doctor?.user?.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{a.doctor?.specialization} · {new Date(a.date).toLocaleDateString()} at {a.timeSlot}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 2 }}>{a.reason}</div>
                </div>
                <span className={`badge badge-${a.status}`}>{a.status}</span>
              </div>
            ))
          }
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: 20 }}>Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Link to="/patient/book" className="btn btn-primary" style={{ justifyContent: 'flex-start', gap: 12 }}>
              📅 Book an Appointment
            </Link>
            <Link to="/patient/appointments" className="btn btn-outline" style={{ justifyContent: 'flex-start', gap: 12 }}>
              📋 View All Appointments
            </Link>
          </div>
          <div style={{ marginTop: 28 }}>
            <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: 12, fontFamily: 'DM Sans' }}>Recent History</h3>
            {past.slice(0, 3).map(a => (
              <div key={a._id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>Dr. {a.doctor?.user?.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{new Date(a.date).toLocaleDateString()}</div>
                </div>
                <span className={`badge badge-${a.status}`}>{a.status}</span>
              </div>
            ))}
            {past.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No past appointments</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
