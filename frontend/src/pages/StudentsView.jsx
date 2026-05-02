import { useState, useEffect } from 'react';
import { Search, Filter, Edit, Trash2, UserPlus, Download, RefreshCw, X } from 'lucide-react';

import { API_BASE_URL as API } from '../apiConfig';
const token = () => localStorage.getItem('token');

const EMPTY_STUDENT = {
  firstName: '', lastName: '', enrollmentNo: '', class: '',
  section: 'A', dateOfBirth: '', parentName: '', parentContact: '', gender: 'Male',
};

const StudentsView = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [form, setForm] = useState(EMPTY_STUDENT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [newCredentials, setNewCredentials] = useState(null);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/students`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) setStudents(data.data);
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStudents(); }, []);

  const openAdd = () => { setEditStudent(null); setForm(EMPTY_STUDENT); setError(''); setNewCredentials(null); setShowModal(true); };
  const openEdit = (student) => {
    setEditStudent(student);
    setForm({
      firstName: student.firstName || '',
      lastName: student.lastName || '',
      enrollmentNo: student.enrollmentNo || '',
      class: student.class || '',
      section: student.section || 'A',
      dateOfBirth: student.dateOfBirth ? student.dateOfBirth.split('T')[0] : '',
      parentName: student.parentName || '',
      parentContact: student.parentContact || '',
      gender: student.gender || 'Male',
    });
    setError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const url = editStudent ? `${API}/students/${editStudent._id}` : `${API}/students`;
      const method = editStudent ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        fetchStudents();
        if (data.credentials) {
          setNewCredentials(data.credentials); // Show login ID + password
        } else {
          setShowModal(false);
        }
      } else setError(data.message || 'Failed to save student.');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    try {
      const res = await fetch(`${API}/students/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (data.success) {
        fetchStudents();
      } else {
        alert(data.message || 'Failed to delete student.');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting student.');
    }
  };

  const filtered = students.filter(s => {
    if (!s) return false;
    const name = `${s.firstName || ''} ${s.lastName || ''}`.toLowerCase();
    const enroll = (s.enrollmentNo || '').toLowerCase();
    const q = searchTerm.toLowerCase();
    const matchQ = !q || name.includes(q) || enroll.includes(q) || (s.parentContact || '').includes(q);
    const matchC = !filterClass || s.class === filterClass;
    return matchQ && matchC;
  });

  const classes = [...new Set(students.map(s => s.class).filter(Boolean))].sort();

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>Students Management</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{students.length} students enrolled · {filtered.length} shown</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={fetchStudents} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 14px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={openAdd} className="btn-accent" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <UserPlus size={18} /> Add Student
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="card" style={{ marginBottom: '1rem', padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={16} />
            <input
              className="input-field"
              placeholder="Search by name, ID, or phone..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '34px' }}
            />
          </div>
          <select value={filterClass} onChange={e => setFilterClass(e.target.value)} className="input-field" style={{ width: 'auto', minWidth: '140px' }}>
            <option value="">All Classes</option>
            {classes.map(c => <option key={c} value={c}>Class {c}</option>)}
          </select>
          {(searchTerm || filterClass) && (
            <button onClick={() => { setSearchTerm(''); setFilterClass(''); }} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '8px 12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', color: '#ef4444', fontSize: '0.8rem', cursor: 'pointer' }}>
              <X size={14} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Enrollment No.</th>
                <th>Class</th>
                <th>Parent</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading students...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👥</div>
                    {searchTerm ? 'No students match your search.' : 'No students yet. Add the first student!'}
                  </td>
                </tr>
              ) : filtered.map(student => (
                <tr key={student._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="avatar">{(student.firstName || '?').charAt(0)}</div>
                      <div>
                        <p style={{ fontWeight: 600 }}>{student.firstName} {student.lastName}</p>
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{student.gender || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{student.enrollmentNo || '—'}</td>
                  <td>
                    <span style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6', padding: '2px 8px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700 }}>
                      {student.class || '—'}{student.section ? `-${student.section}` : ''}
                    </span>
                  </td>
                  <td>{student.parentName || '—'}</td>
                  <td>{student.parentContact || '—'}</td>
                  <td><span className="badge badge-success">Active</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => openEdit(student)} style={{ padding: '5px 10px', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Edit size={12} /> Edit
                      </button>
                      <button onClick={() => handleDelete(student._id, `${student.firstName} ${student.lastName}`)} style={{ padding: '5px 10px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}>
          <div style={{ background: 'var(--surface-color)', borderRadius: '16px', padding: '1.5rem', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{editStudent ? 'Edit Student' : 'Add New Student'}</h3>
              <button onClick={() => setShowModal(false)} style={{ fontSize: '20px', color: 'var(--text-secondary)', cursor: 'pointer' }}>×</button>
            </div>
            {/* Credentials display after creation */}
            {newCredentials ? (
              <div>
                <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '12px', padding: '16px', marginBottom: '16px' }}>
                  <p style={{ fontWeight: 700, color: '#10b981', marginBottom: '12px', fontSize: '1rem' }}>✅ Student Account Created!</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                    <div style={{ background: 'var(--surface-color)', padding: '10px 14px', borderRadius: '8px' }}>
                      <p style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Login ID</p>
                      <p style={{ fontWeight: 800, fontFamily: 'monospace', fontSize: '1rem', color: 'var(--primary-blue)' }}>{newCredentials.loginId}</p>
                    </div>
                    <div style={{ background: 'var(--surface-color)', padding: '10px 14px', borderRadius: '8px' }}>
                      <p style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Password (DOB)</p>
                      <p style={{ fontWeight: 800, fontFamily: 'monospace', fontSize: '1rem', color: 'var(--accent-gold)' }}>{newCredentials.password}</p>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    📋 Share these credentials with the student. The password is their <strong>date of birth in DDMMYYYY format</strong>.
                  </p>
                </div>
                <button onClick={() => { setShowModal(false); setNewCredentials(null); }} className="btn-accent" style={{ width: '100%' }}>Done</button>
              </div>
            ) : (
            <>
            {error && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px', color: '#ef4444', fontSize: '0.82rem' }}>
                ⚠️ {error}
              </div>
            )}
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[
                  { key: 'firstName', label: 'First Name *', placeholder: 'Aarav', required: true },
                  { key: 'lastName', label: 'Last Name *', placeholder: 'Sharma', required: true },
                  { key: 'enrollmentNo', label: 'Enrollment No. *', placeholder: 'APJ/2024/001', required: true },
                  { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                  { key: 'parentName', label: "Parent's Name", placeholder: 'Mr. R.K. Sharma' },
                  { key: 'parentContact', label: 'Parent Contact', placeholder: '9876543210' },
                ].map(({ key, label, placeholder, required, type }) => (
                  <div key={key}>
                    <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>{label}</label>
                    <input
                      type={type || 'text'}
                      value={form[key]}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      className="input-field"
                      placeholder={placeholder}
                      required={required}
                      style={{ fontSize: '0.88rem' }}
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Class *</label>
                  <select value={form.class} onChange={e => setForm(f => ({ ...f, class: e.target.value }))} className="input-field" required>
                    <option value="">Select</option>
                    {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Section</label>
                  <select value={form.section} onChange={e => setForm(f => ({ ...f, section: e.target.value }))} className="input-field">
                    {['A','B','C','D'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Gender</label>
                  <select value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))} className="input-field">
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn-accent" style={{ flex: 1 }}>
                  {saving ? 'Saving...' : editStudent ? 'Update Student' : 'Add Student'}
                </button>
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

export default StudentsView;
