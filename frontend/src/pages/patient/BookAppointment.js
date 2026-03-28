import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

export default function BookAppointment() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get('/doctors').then(r => setDoctors(r.data));
  }, []);

  useEffect(() => {
    if (selectedDoctor && date) {
      setSlotsLoading(true);
      setSelectedSlot('');
      api.get(`/doctors/${selectedDoctor._id}/slots?date=${date}`)
        .then(r => setSlots(r.data.slots || []))
        .finally(() => setSlotsLoading(false));
    }
  }, [selectedDoctor, date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDoctor || !date || !selectedSlot || !reason) {
      setError('Please fill all fields'); return;
    }
    setError(''); setLoading(true);
    try {
      await api.post('/appointments', { doctorId: selectedDoctor._id, date, timeSlot: selectedSlot, reason });
      setSuccess('Appointment booked! A confirmation email has been sent to you.');
      setTimeout(() => navigate('/patient/appointments'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally { setLoading(false); }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <div className="page-header">
        <h1>Book an Appointment</h1>
        <p>Choose a doctor, pick a date and time slot</p>
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Step 1: Choose Doctor */}
        <div>
          <h2 style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: 16, fontFamily: 'DM Sans' }}>Step 1 — Select Doctor</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 520, overflowY: 'auto', paddingRight: 4 }}>
            {doctors.map(doc => (
              <div key={doc._id} onClick={() => { setSelectedDoctor(doc); setDate(''); setSlots([]); setSelectedSlot(''); }}
                className="card" style={{
                  cursor: 'pointer', padding: '16px 20px',
                  border: selectedDoctor?._id === doc._id ? '2px solid var(--accent)' : '1.5px solid var(--border)',
                  background: selectedDoctor?._id === doc._id ? '#f0faff' : '#fff',
                  transition: 'all 0.2s'
                }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.3rem', flexShrink: 0 }}>
                    👨‍⚕️
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--text)' }}>Dr. {doc.user?.name}</div>
                    <div style={{ color: 'var(--accent)', fontSize: '0.85rem', fontWeight: 600 }}>{doc.specialization}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 2 }}>
                      {doc.experience} yrs exp · ₹{doc.fee} · {doc.availableTimeStart}–{doc.availableTimeEnd}
                    </div>
                    {doc.availableDays && <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{doc.availableDays.join(', ')}</div>}
                  </div>
                  {selectedDoctor?._id === doc._id && <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontSize: '1.3rem' }}>✓</span>}
                </div>
              </div>
            ))}
            {doctors.length === 0 && <div className="empty-state"><div className="icon">👨‍⚕️</div><h3>No doctors available</h3></div>}
          </div>
        </div>

        {/* Step 2 & 3 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <h2 style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: 16, fontFamily: 'DM Sans' }}>Step 2 — Pick Date & Slot</h2>
            <div className="form-group">
              <label>Appointment Date</label>
              <input type="date" min={today} value={date} onChange={e => setDate(e.target.value)} disabled={!selectedDoctor} />
            </div>
            {date && (
              <div>
                <label style={{ display: 'block', fontWeight: 500, marginBottom: 10, color: 'var(--text-muted)', fontSize: '0.9rem' }}>Available Time Slots</label>
                {slotsLoading ? <div style={{ textAlign: 'center', padding: 20 }}><div className="spinner" style={{ margin: 'auto' }} /></div>
                  : slots.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No slots available for this date.</p>
                  : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {slots.map(slot => (
                        <button key={slot} type="button" onClick={() => setSelectedSlot(slot)}
                          className="btn btn-sm"
                          style={{
                            background: selectedSlot === slot ? 'var(--accent)' : '#fff',
                            color: selectedSlot === slot ? '#fff' : 'var(--primary)',
                            border: `1.5px solid ${selectedSlot === slot ? 'var(--accent)' : 'var(--border)'}`,
                          }}>
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: 16, fontFamily: 'DM Sans' }}>Step 3 — Reason & Confirm</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Reason for Visit</label>
                <textarea rows={3} placeholder="Describe your symptoms or reason..." value={reason} onChange={e => setReason(e.target.value)} style={{ resize: 'vertical' }} required />
              </div>
              {selectedDoctor && (
                <div style={{ background: 'var(--bg)', borderRadius: 8, padding: '12px 16px', marginBottom: 16, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  <div><strong>Doctor:</strong> Dr. {selectedDoctor.user?.name}</div>
                  {date && <div><strong>Date:</strong> {new Date(date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>}
                  {selectedSlot && <div><strong>Time:</strong> {selectedSlot}</div>}
                  <div><strong>Fee:</strong> ₹{selectedDoctor.fee}</div>
                </div>
              )}
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading || !selectedSlot}>
                {loading ? 'Booking...' : '✅ Confirm Appointment'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
