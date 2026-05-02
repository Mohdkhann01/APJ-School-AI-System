import { useState, useEffect } from 'react';
import { DollarSign, Download, ExternalLink, Plus, RefreshCw } from 'lucide-react';

import { API_BASE_URL as API } from '../apiConfig';

const FeesView = () => {
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({ totalCollected: 0, totalPending: 0, paidCount: 0, pendingCount: 0 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ studentId: '', feeType: 'Tuition', amount: '', dueDate: '', status: 'Pending' });
  const [saving, setSaving] = useState(false);

  const token = () => localStorage.getItem('token');

  const fetchFees = async () => {
    setLoading(true);
    try {
      let url = `${API}/fees`;
      if (filterStatus) url += `?status=${filterStatus}`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) {
        setFees(data.data);
        if (data.summary) setSummary(data.summary);
      }
    } catch (err) {
      console.error('Error fetching fees:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await fetch(`${API}/students`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) setStudents(data.data);
    } catch {}
  };

  useEffect(() => { fetchFees(); }, [filterStatus]);

  const handleAddFee = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API}/fees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      const data = await res.json();
      if (data.success) { setShowModal(false); fetchFees(); setForm({ studentId: '', feeType: 'Tuition', amount: '', dueDate: '', status: 'Pending' }); }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const markPaid = async (id) => {
    try {
      await fetch(`${API}/fees/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ status: 'Paid' }),
      });
      fetchFees();
    } catch (err) {
      console.error(err);
    }
  };

  const markUnpaid = async (id) => {
    try {
      await fetch(`${API}/fees/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ status: 'Pending' }),
      });
      fetchFees();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this fee record? This action cannot be undone.')) return;
    try {
      const res = await fetch(`${API}/fees/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (data.success) {
        fetchFees();
      } else {
        alert(data.message || 'Failed to delete fee record.');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting fee record.');
    }
  };

  const collectionPct = (summary.totalCollected + summary.totalPending) > 0
    ? ((summary.totalCollected / (summary.totalCollected + summary.totalPending)) * 100).toFixed(0)
    : 0;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>Fees Management</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Manage student payments and fee collections</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input-field" style={{ padding: '8px 12px', width: 'auto' }}>
            <option value="">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
          </select>
          <button onClick={() => { fetchStudents(); setShowModal(true); }} className="btn-accent" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={16} /> Add Fee Record
          </button>
        </div>
      </div>

      {/* Live Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Total Collected</p>
          <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10b981', marginTop: '4px' }}>₹{summary.totalCollected.toLocaleString('en-IN')}</p>
          <p style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '4px' }}>↑ {summary.paidCount} payments</p>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #ef4444' }}>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Pending Dues</p>
          <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ef4444', marginTop: '4px' }}>₹{summary.totalPending.toLocaleString('en-IN')}</p>
          <p style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '4px' }}>{summary.pendingCount} students remaining</p>
        </div>
        <div className="card" style={{ borderLeft: '4px solid var(--accent-gold)' }}>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Collection Rate</p>
          <p style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '4px' }}>{collectionPct}%</p>
          <div style={{ width: '100%', background: '#e2e8f0', borderRadius: '4px', height: '5px', marginTop: '8px' }}>
            <div style={{ width: `${collectionPct}%`, background: 'var(--accent-gold)', height: '5px', borderRadius: '4px', transition: 'width 0.5s' }} />
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #3b82f6' }}>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Total Records</p>
          <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#3b82f6', marginTop: '4px' }}>{fees.length}</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>All fee entries</p>
        </div>
      </div>



      {/* Fees List */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontWeight: 700 }}>Fee Records</h3>
          <button onClick={fetchFees} style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-secondary)', fontSize: '0.8rem', background: 'none', border: 'none', cursor: 'pointer' }}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Fee Type</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading records...</td></tr>
              ) : fees.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>💰</div>
                    No fee records found. Add one to get started.
                  </td>
                </tr>
              ) : fees.map(record => {
                const student = record.studentId;
                const name = student ? `${student.firstName} ${student.lastName}` : 'Unknown Student';
                return (
                  <tr key={record._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar">{name.charAt(0)}</div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{name}</p>
                          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Class {student?.class || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td>{record.feeType}</td>
                    <td style={{ fontWeight: 700, color: record.status === 'Paid' ? '#10b981' : '#ef4444' }}>
                      ₹{(record.amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td>{record.dueDate ? new Date(record.dueDate).toLocaleDateString('en-IN') : '—'}</td>
                    <td>
                      <span className={`badge ${record.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>{record.status}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        {record.status !== 'Paid' ? (
                          <button onClick={() => markPaid(record._id)} style={{ padding: '4px 10px', background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                            ✓ Mark Paid
                          </button>
                        ) : (
                          <button onClick={() => markUnpaid(record._id)} style={{ padding: '4px 10px', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                            Unpaid
                          </button>
                        )}
                        <button onClick={() => handleDelete(record._id)} style={{ padding: '4px 10px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Fee Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}>
          <div style={{ background: 'var(--surface-color)', borderRadius: '16px', padding: '1.5rem', width: '100%', maxWidth: '450px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>Add Fee Record</h3>
              <button onClick={() => setShowModal(false)} style={{ fontSize: '20px', color: 'var(--text-secondary)', cursor: 'pointer' }}>×</button>
            </div>
            <form onSubmit={handleAddFee} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Student *</label>
                <select value={form.studentId} onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} className="input-field" required>
                  <option value="">Select Student</option>
                  {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} — Class {s.class}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Fee Type *</label>
                  <select value={form.feeType} onChange={e => setForm(f => ({ ...f, feeType: e.target.value }))} className="input-field">
                    {['Tuition','Exam','Transport','Library','Sports','Miscellaneous'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Amount (₹) *</label>
                  <input type="number" min="1" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} className="input-field" placeholder="e.g. 500" required />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Due Date</label>
                  <input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="input-field">
                    <option>Pending</option><option>Paid</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn-accent" style={{ flex: 1 }}>{saving ? 'Saving...' : 'Save Record'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeesView;
