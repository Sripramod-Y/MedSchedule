import React, { useEffect, useState } from 'react';
import api from '../../utils/api';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export default function DoctorProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/doctors/profile/me').then(r => {
      setProfile(r.data);
      setForm({
        specialization: r.data.specialization,
        experience: r.data.experience,
        availableDays: r.data.availableDays,
        availableTimeStart: r.data.availableTimeStart,
        availableTimeEnd: r.data.availableTimeEnd,
        slotDuration: r.data.slotDuration,
        fee: r.data.fee,
        bio: r.data.bio || '',
      });
    }).finally(() => setLoading(false));
  }, []);

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      availableDays: f.availableDays.includes(day)
        ? f.availableDays.filter(d => d !== day)
        : [...f.availableDays, day]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSuccess(''); setSaving(true);
    try {
      const r = await api.put('/doctors/profile/me', form);
      setProfile(r.data);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update');
    } finally { setSaving(false); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Update your professional details and availability</p>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--primary)', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>👨‍⚕️</div>
          <h2 style={{ fontSize: '1.4rem' }}>Dr. {profile?.user?.name}</h2>
          <p style={{ color: 'var(--accent)', fontWeight: 600, margin: '4px 0' }}>{profile?.specialization}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{profile?.user?.email}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{profile?.user?.phone || 'No phone set'}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 24 }}>
            <div style={{ background: 'var(--bg)', borderRadius: 8, padding: 14 }}>
              <div style={{ fontWeight: 700, fontSize: '1.5rem', color: 'var(--primary)' }}>{profile?.experience}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Years Exp.</div>
            </div>
            <div style={{ background: 'var(--bg)', borderRadius: 8, padding: 14 }}>
              <div style={{ fontWeight: 700, fontSize: '1.5rem', color: 'var(--primary)' }}>₹{profile?.fee}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Consult Fee</div>
            </div>
          </div>
          {profile?.bio && <p style={{ marginTop: 16, fontSize: '0.88rem', color: 'var(--text-muted)', fontStyle: 'italic', lineHeight: 1.6 }}>{profile.bio}</p>}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: 24 }}>Edit Profile</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label>Specialization</label>
                <input value={form.specialization || ''} onChange={e => setForm({ ...form, specialization: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Experience (years)</label>
                <input type="number" value={form.experience || ''} onChange={e => setForm({ ...form, experience: e.target.value })} required />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Consultation Fee (₹)</label>
                <input type="number" value={form.fee || ''} onChange={e => setForm({ ...form, fee: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Slot Duration (mins)</label>
                <select value={form.slotDuration || 30} onChange={e => setForm({ ...form, slotDuration: Number(e.target.value) })}>
                  <option value={15}>15 min</option>
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Start Time</label>
                <input type="time" value={form.availableTimeStart || ''} onChange={e => setForm({ ...form, availableTimeStart: e.target.value })} />
              </div>
              <div className="form-group">
                <label>End Time</label>
                <input type="time" value={form.availableTimeEnd || ''} onChange={e => setForm({ ...form, availableTimeEnd: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Available Days</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                {DAYS.map(day => (
                  <button key={day} type="button" onClick={() => toggleDay(day)}
                    className="btn btn-sm"
                    style={{
                      background: form.availableDays?.includes(day) ? 'var(--accent)' : '#fff',
                      color: form.availableDays?.includes(day) ? '#fff' : 'var(--text)',
                      border: `1.5px solid ${form.availableDays?.includes(day) ? 'var(--accent)' : 'var(--border)'}`,
                    }}>
                    {day.slice(0,3)}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea rows={3} value={form.bio || ''} onChange={e => setForm({ ...form, bio: e.target.value })} style={{ resize: 'vertical' }} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
              {saving ? 'Saving...' : '💾 Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
