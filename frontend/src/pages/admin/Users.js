import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchUsers = () => {
    setLoading(true);
    api.get('/admin/users').then(r => setUsers(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchUsers();
    } catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
  };

  const filtered = filter === 'all' ? users : users.filter(u => u.role === filter);

  return (
    <div>
      <div className="page-header">
        <h1>Manage Users</h1>
        <p>All registered users in the system — {users.length} total</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {['all', 'patient', 'doctor', 'admin'].map(r => (
          <button key={r} onClick={() => setFilter(r)} className="btn btn-sm"
            style={{ background: filter === r ? 'var(--primary)' : '#fff', color: filter === r ? '#fff' : 'var(--text)', border: '1.5px solid var(--border)', textTransform: 'capitalize' }}>
            {r === 'all' ? 'All' : r} ({r === 'all' ? users.length : users.filter(u => u.role === r).length})
          </button>
        ))}
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Joined</th><th>Action</th></tr></thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{u.email}</td>
                  <td><span className="badge" style={{ background: u.role === 'doctor' ? '#dbeafe' : u.role === 'admin' ? '#fce7f3' : '#d1fae5', color: u.role === 'doctor' ? '#1e40af' : u.role === 'admin' ? '#9d174d' : '#065f46' }}>{u.role}</span></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{u.phone || '—'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    {u._id !== me._id && (
                      <button onClick={() => handleDelete(u._id, u.name)} className="btn btn-danger btn-sm">Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-state"><div className="icon">👥</div><h3>No users found</h3></div>}
        </div>
      )}
    </div>
  );
}
