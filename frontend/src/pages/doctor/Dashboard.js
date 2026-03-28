import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/doctors/appointments/me').then(r => setAppointments(r.data)).finally(() => setLoading(false));
  }, []);

  const today = new Date(); today.setHours(0,0,0,0);
  const todayAppts = appointments.filter(a => { const d = new Date(a.date); d.setHours(0,0,0,0); return d.getTime() === today.getTime(); });
  const upcoming = appointments.filter(a => new Date(a.date) >= new Date() && a.status !== 'cancelled');
  const pending = appointments.filter(a => a.status === 'pending');

  const stats = [
    { label: "Today's Appointments", value: todayAppts.length, icon: '📅', color: '#0f4c81' },
    { label: 'Upcoming', value: upcoming.length, icon: '⏰', color: '#00b4d8' },
    { label: 'Pending Approval', value: pending.length, icon: '🔔', color: '#d97706' },
    { label: 'Total Seen', value: appointments.filter(a => a.status === 'completed').length, icon: '✅', color: '#16a34a' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Dr. {user.name}'s Dashboard</h1>
        <p>Manage your appointments and patient schedule</p>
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
            <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>Today's Schedule</h2>
            <Link to="/doctor/appointments" className="btn btn-sm btn-outline">View All</Link>
          </div>
          {loading ? <div className="loading"><div className="spinner" /></div>
            : todayAppts.length === 0 ? (
              <div className="empty-state"><div className="icon">🗓️</div><h3>No appointments today</h3><p>Enjoy your free day!</p></div>
            ) : todayAppts.map(a => (
              <div key={a._id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{a.patient?.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{a.timeSlot} · {a.reason}</div>
                </div>
                <span className={`badge badge-${a.status}`}>{a.status}</span>
              </div>
            ))
          }
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: 20 }}>Upcoming Appointments</h2>
          {loading ? <div className="loading"><div className="spinner" /></div>
            : upcoming.length === 0 ? (
              <div className="empty-state"><div className="icon">📋</div><h3>No upcoming appointments</h3></div>
            ) : upcoming.slice(0, 6).map(a => (
              <div key={a._id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{a.patient?.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    {new Date(a.date).toLocaleDateString()} at {a.timeSlot}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{a.reason}</div>
                </div>
                <span className={`badge badge-${a.status}`}>{a.status}</span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}
