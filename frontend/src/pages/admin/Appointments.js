import React, { useEffect, useState } from 'react';
import api from '../../utils/api';

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/admin/appointments').then(r => setAppointments(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <div>
      <div className="page-header">
        <h1>All Appointments</h1>
        <p>System-wide view of every appointment — {appointments.length} total</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className="btn btn-sm"
            style={{ background: filter === s ? 'var(--primary)' : '#fff', color: filter === s ? '#fff' : 'var(--text)', border: '1.5px solid var(--border)', textTransform: 'capitalize' }}>
            {s === 'all' ? 'All' : s} ({s === 'all' ? appointments.length : appointments.filter(a => a.status === s).length})
          </button>
        ))}
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div>
        : filtered.length === 0 ? (
          <div className="card"><div className="empty-state"><div className="icon">📋</div><h3>No appointments found</h3></div></div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'auto' }}>
            <table>
              <thead><tr><th>Patient</th><th>Doctor</th><th>Specialization</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th></tr></thead>
              <tbody>
                {filtered.map(a => (
                  <tr key={a._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{a.patient?.name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{a.patient?.email}</div>
                    </td>
                    <td style={{ fontWeight: 600 }}>Dr. {a.doctor?.user?.name}</td>
                    <td style={{ color: 'var(--accent)', fontWeight: 500 }}>{a.doctor?.specialization}</td>
                    <td style={{ fontSize: '0.88rem' }}>{new Date(a.date).toLocaleDateString()}</td>
                    <td style={{ fontSize: '0.88rem' }}>{a.timeSlot}</td>
                    <td style={{ fontSize: '0.85rem', maxWidth: 160, color: 'var(--text-muted)' }}>{a.reason}</td>
                    <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </div>
  );
}
