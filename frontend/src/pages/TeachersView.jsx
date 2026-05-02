import { useState, useEffect } from 'react';
import { UserPlus, Edit, Trash2, RefreshCw, Search, RotateCcw, X } from 'lucide-react';

import { API_BASE_URL as API } from '../apiConfig';
const token = () => localStorage.getItem('token');

const EMPTY = {
  name: '', subject: '', dateOfBirth: '', assignedClass: '',
  assignedSection: 'A', phone: '', email: '',
};

const TeachersView = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTeacher, setEditTeacher] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [newCredentials, setNewCredentials] = useState(null);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/teachers`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) setTeachers(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTeachers(); }, []);

  const openAdd = () => { setEditTeacher(null); setForm(EMPTY); setError(''); setNewCredentials(null); setShowModal(true); };
  const openEdit = (t) => {
    setEditTeacher(t);
    setForm({ name: t.name || '', subject: t.subject || '', dateOfBirth: t.dateOfBirth || '', assignedClass: t.assignedClass || '', assignedSection: t.assignedSection || 'A', phone: t.phone || '', email: t.email || '' });
    setError(''); setNewCredentials(null); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const url = editTeacher ? `${API}/teachers/${editTeacher._id}` : `${API}/teachers`;
      const method = editTeacher ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        if (data.credentials) setNewCredentials(data.credentials);
        else { setShowModal(false); }
        fetchTeachers();
      } else {
        setError(data.message || 'Failed to save.');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}? Their login account will also be removed.`)) return;
    try {
      const res = await fetch(`${API}/teachers/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) {
        fetchTeachers();
      } else {
        alert(data.message || 'Failed to delete teacher.');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting teacher.');
    }
  };

  const handleResetPassword = async (id, name) => {
    if (!confirm(`Reset ${name}'s password to their date of birth?`)) return;
    try {
      const res = await fetch(`${API}/teachers/${id}/reset-password`, { method: 'PUT', headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) alert(`✅ ${name}'s password has been reset to their date of birth.`);
      else alert('Failed: ' + data.message);
    } catch (err) { alert('Error resetting password.'); }
  };

  const filtered = teachers.filter(t => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (t.name || '').toLowerCase().includes(q) || (t.loginId || '').toLowerCase().includes(q) || (t.assignedClass || '').includes(q);
  });

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>Teachers Management</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{teachers.length} teachers registered</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={fetchTeachers} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 14px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={openAdd} className="btn-accent" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <UserPlus size={18} /> Add Teacher
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem', padding: '1rem' }}>
        <div style={{ position: 'relative' }}>
          <Search style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={16} />
          <input className="input-field" placeholder="Search by name, login ID, or class..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '34px' }} />
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Teacher</th>
                <th>Login ID</th>
                <th>Class</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading teachers...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👨‍🏫</div>
                    No teachers yet. Add your first teacher!
                  </td>
                </tr>
              ) : filtered.map(teacher => (
                <tr key={teacher._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="avatar">{(teacher.name || '?').charAt(0)}</div>
                      <div>
                        <p style={{ fontWeight: 600 }}>{teacher.name}</p>
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{teacher.email || 'No email'}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <code style={{ background: 'var(--bg-color)', padding: '3px 8px', borderRadius: '6px', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-blue)' }}>
                      {teacher.loginId || '—'}
                    </code>
                  </td>
                  <td>
                    {teacher.assignedClass ? (
                      <span style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6', padding: '2px 8px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700 }}>
                        Class {teacher.assignedClass}-{teacher.assignedSection || 'A'}
                      </span>
                    ) : '—'}
                  </td>
                  <td>{teacher.phone || '—'}</td>
                  <td>
                    <span className={`badge ${teacher.isActive !== false ? 'badge-success' : 'badge-danger'}`}>
                      {teacher.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                      <button onClick={() => openEdit(teacher)} style={{ padding: '4px 8px', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '6px', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Edit size={11} /> Edit
                      </button>
                      <button onClick={() => handleResetPassword(teacher._id, teacher.name)} title="Reset password to DOB" style={{ padding: '4px 8px', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '6px', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <RotateCcw size={11} /> Reset PWD
                      </button>
                      <button onClick={() => handleDelete(teacher._id, teacher.name)} style={{ padding: '4px 8px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '6px', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Trash2 size={11} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}>
          <div style={{ background: 'var(--surface-color)', borderRadius: '16px', padding: '1.5rem', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h3 style={{ fontWeight: 700 }}>{editTeacher ? 'Edit Teacher' : 'Add New Teacher'}</h3>
              <button onClick={() => setShowModal(false)} style={{ fontSize: '20px', color: 'var(--text-secondary)', cursor: 'pointer', background: 'none', border: 'none' }}>×</button>
            </div>

            {/* Show credentials after creation */}
            {newCredentials && (
              <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '10px', padding: '14px', marginBottom: '16px' }}>
                <p style={{ fontWeight: 700, color: '#10b981', marginBottom: '8px' }}>✅ Teacher Account Created!</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div style={{ background: 'var(--surface-color)', padding: '8px 12px', borderRadius: '8px' }}>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Login ID</p>
                    <p style={{ fontWeight: 800, fontFamily: 'monospace', fontSize: '0.95rem' }}>{newCredentials.loginId}</p>
                  </div>
                  <div style={{ background: 'var(--surface-color)', padding: '8px 12px', borderRadius: '8px' }}>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Password (DOB)</p>
                    <p style={{ fontWeight: 800, fontFamily: 'monospace', fontSize: '0.95rem' }}>{newCredentials.password}</p>
                  </div>
                </div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '8px' }}>Share these credentials with the teacher. Password = Date of Birth (DDMMYYYY)</p>
                <button onClick={() => setShowModal(false)} className="btn-accent" style={{ width: '100%', marginTop: '10px' }}>Done</button>
              </div>
            )}

            {!newCredentials && (
              <>
                {error && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '10px', marginBottom: '12px', color: '#ef4444', fontSize: '0.82rem' }}>⚠️ {error}</div>}
                <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {[
                      { key: 'name', label: 'Full Name *', placeholder: 'e.g. Mr. Ramesh Kumar', required: true },
                      { key: 'dateOfBirth', label: 'Date of Birth * (= Password)', type: 'date', required: !editTeacher },
                      { key: 'phone', label: 'Phone No.', placeholder: '9876543210' },
                      { key: 'email', label: 'Email (optional)', type: 'email', placeholder: 'teacher@school.com' },
                      { key: 'subject', label: 'Subject', placeholder: 'e.g. Mathematics' },
                    ].map(({ key, label, placeholder, required, type }) => (
                      <div key={key}>
                        <label style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>{label}</label>
                        <input type={type || 'text'} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className="input-field" placeholder={placeholder} required={required} style={{ fontSize: '0.88rem' }} />
                      </div>
                    ))}
                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Assigned Class</label>
                      <select value={form.assignedClass} onChange={e => setForm(f => ({ ...f, assignedClass: e.target.value }))} className="input-field">
                        <option value="">None</option>
                        {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => <option key={c} value={c}>Class {c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Section</label>
                      <select value={form.assignedSection} onChange={e => setForm(f => ({ ...f, assignedSection: e.target.value }))} className="input-field">
                        {['A','B','C','D'].map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  {!editTeacher && (
                    <div style={{ background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '8px', padding: '10px', fontSize: '0.78rem', color: '#3b82f6' }}>
                      ℹ️ A Login ID (TCH-XXXX-XXX) will be auto-generated. Password will be the teacher's Date of Birth (DDMMYYYY format).
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
                    <button type="submit" disabled={saving} className="btn-accent" style={{ flex: 1 }}>{saving ? 'Saving...' : editTeacher ? 'Update Teacher' : 'Add Teacher'}</button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeachersView;
