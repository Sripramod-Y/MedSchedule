import React, { useEffect, useState } from 'react';
import api from '../../utils/api';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchAppointments = () => {
    setLoading(true);
    api.get('/appointments/me').then(r => setAppointments(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <div>
      <div className="page-header">
        <h1>My Appointments</h1>
        <p>Track and manage all your booked appointments</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className="btn btn-sm"
            style={{ background: filter === s ? 'var(--primary)' : '#fff', color: filter === s ? '#fff' : 'var(--text)', border: '1.5px solid var(--border)', textTransform: 'capitalize' }}>
            {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div>
        : filtered.length === 0 ? (
          <div className="card"><div className="empty-state"><div className="icon">📋</div><h3>No appointments found</h3></div></div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table>
              <thead><tr>
                <th>Doctor</th><th>Specialization</th><th>Date & Time</th><th>Reason</th><th>Notes</th><th>Status</th><th>Action</th>
              </tr></thead>
              <tbody>
                {filtered.map(a => (
                  <tr key={a._id}>
                    <td style={{ fontWeight: 600 }}>Dr. {a.doctor?.user?.name}</td>
                    <td style={{ color: 'var(--accent)', fontWeight: 500 }}>{a.doctor?.specialization}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{new Date(a.date).toLocaleDateString()}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{a.timeSlot}</div>
                    </td>
                    <td style={{ maxWidth: 180, fontSize: '0.88rem' }}>{a.reason}</td>
                    <td style={{ maxWidth: 160, fontSize: '0.83rem', color: 'var(--text-muted)' }}>{a.notes || '—'}</td>
                    <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                    <td>
                      {(a.status === 'pending' || a.status === 'confirmed') && new Date(a.date) > new Date() && (
                        <button onClick={() => handleCancel(a._id)} className="btn btn-danger btn-sm">Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </div>
  );
}
