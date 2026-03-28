import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient', phone: '', specialization: '', experience: '', fee: '', bio: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const user = await register(form);
      navigate(user.role === 'doctor' ? '/doctor' : user.role === 'admin' ? '/admin' : '/patient');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0f4c81 0%, #00b4d8 100%)', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: 500 }}>
        <div className="card" style={{ padding: 40 }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 6 }}>🏥</div>
            <h1 style={{ fontSize: '1.6rem', color: 'var(--primary)' }}>Create Account</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Join MediBook today</p>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label>Full Name</label>
                <input placeholder="John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Password</label>
                <input type="password" placeholder="Min 6 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input placeholder="+91 9999999999" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            {form.role === 'doctor' && (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Specialization</label>
                    <input placeholder="e.g. Cardiologist" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Experience (years)</label>
                    <input type="number" placeholder="5" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Consultation Fee (₹)</label>
                  <input type="number" placeholder="500" value={form.fee} onChange={e => setForm({ ...form, fee: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Bio</label>
                  <textarea rows={3} placeholder="Brief description about yourself..." value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} style={{ resize: 'vertical' }} />
                </div>
              </>
            )}
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: 8 }} disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
