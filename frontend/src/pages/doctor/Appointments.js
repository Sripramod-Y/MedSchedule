import React, { useEffect, useState } from 'react';
import api from '../../utils/api';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState('');
  const [notesModal, setNotesModal] = useState(null);
  const [notes, setNotes] = useState('');

  const fetchAppointments = () => {
    setLoading(true);
    api.get('/doctors/appointments/me').then(r => setAppointments(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, []);

  const updateStatus = async (id, status, apptNotes) => {
    setUpdating(id);
    try {
      await api.patch(`/appointments/${id}/status`, { status, notes: apptNotes });
      fetchAppointments();
      setNotesModal(null); setNotes('');
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally { setUpdating(''); }
  };

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <div>
      <div className="page-header">
        <h1>Appointments</h1>
        <p>Review and manage your patient appointments</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className="btn btn-sm"
            style={{ background: filter === s ? 'var(--primary)' : '#fff', color: filter === s ? '#fff' : 'var(--text)', border: '1.5px solid var(--border)', textTransform: 'capitalize' }}>
            {s === 'all' ? 'All' : s}
            {s !== 'all' && <span style={{ marginLeft: 4, background: 'rgba(255,255,255,0.3)', borderRadius: 10, padding: '1px 6px', fontSize: '0.75rem' }}>
              {appointments.filter(a => a.status === s).length}
            </span>}
          </button>
        ))}
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div>
        : filtered.length === 0 ? (
          <div className="card"><div className="empty-state"><div className="icon">📋</div><h3>No appointments found</h3></div></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map(a => (
              <div key={a._id} className="card" style={{ padding: '20px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>🧑‍🤝‍🧑</div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1rem' }}>{a.patient?.name}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{a.patient?.email} · {a.patient?.phone || 'No phone'}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                      <span>📅 {new Date(a.date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                      <span>⏰ {a.timeSlot}</span>
                      <span>💬 {a.reason}</span>
                    </div>
                    {a.notes && <div style={{ marginTop: 8, padding: '8px 12px', background: 'var(--bg)', borderRadius: 6, fontSize: '0.85rem', color: 'var(--text-muted)' }}>📝 {a.notes}</div>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                    <span className={`badge badge-${a.status}`}>{a.status}</span>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {a.status === 'pending' && (
                        <button onClick={() => updateStatus(a._id, 'confirmed')} className="btn btn-sm" disabled={updating === a._id}
                          style={{ background: '#d1fae5', color: '#065f46', border: '1px solid #6ee7b7' }}>
                          ✓ Confirm
                        </button>
                      )}
                      {(a.status === 'pending' || a.status === 'confirmed') && (
                        <button onClick={() => { setNotesModal(a._id); setNotes(''); }} className="btn btn-sm btn-accent">
                          ✅ Complete
                        </button>
                      )}
                      {a.status !== 'cancelled' && a.status !== 'completed' && (
                        <button onClick={() => updateStatus(a._id, 'cancelled')} className="btn btn-sm btn-danger" disabled={updating === a._id}>
                          ✕ Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      {/* Notes modal for completing */}
      {notesModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '100%', maxWidth: 420, padding: 32 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--primary)' }}>Complete Appointment</h3>
            <div className="form-group">
              <label>Doctor's Notes (optional)</label>
              <textarea rows={4} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Prescription, follow-up instructions..." style={{ resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => updateStatus(notesModal, 'completed', notes)} className="btn btn-accent" style={{ flex: 1 }}>Mark Completed</button>
              <button onClick={() => setNotesModal(null)} className="btn btn-outline">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
