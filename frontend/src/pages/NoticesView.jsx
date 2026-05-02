import { useState, useEffect } from 'react';
import { Pin, Trash2, Plus, Bell, AlertCircle, BookOpen, Calendar, Tag } from 'lucide-react';

import { API_BASE_URL as API } from '../apiConfig';
const token = () => localStorage.getItem('token');

const CAT_COLORS = {
  General: '#3b82f6', Exam: '#8b5cf6', Holiday: '#10b981',
  Fee: '#f59e0b', Event: '#ec4899', Urgent: '#ef4444', Homework: '#14b8a6',
};
const CAT_ICONS = { General: '📋', Exam: '📝', Holiday: '🏖️', Fee: '💰', Event: '📅', Urgent: '🚨', Homework: '📚' };

const NoticesView = ({ userRole = 'admin', readOnly = false }) => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState('');
  const [form, setForm] = useState({
    title: '', content: '', category: 'General',
    targetRole: 'all', targetClass: '', isPinned: false, expiresAt: '',
  });

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/notices`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) setNotices(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotices(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API}/notices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ ...form, targetClass: form.targetClass || null, expiresAt: form.expiresAt || null }),
      });
      const data = await res.json();
      if (data.success) {
        setShowModal(false);
        setForm({ title: '', content: '', category: 'General', targetRole: 'all', targetClass: '', isPinned: false, expiresAt: '' });
        fetchNotices();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notice?')) return;
    try {
      const res = await fetch(`${API}/notices/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) {
        fetchNotices();
      } else {
        alert(data.message || 'Failed to delete notice.');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting notice.');
    }
  };

  const togglePin = async (notice) => {
    try {
      await fetch(`${API}/notices/${notice._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ isPinned: !notice.isPinned }),
      });
      fetchNotices();
    } catch (err) { console.error(err); }
  };

  const filtered = filterCat ? notices.filter(n => n.category === filterCat) : notices;
  const canCreate = !readOnly && (userRole === 'admin' || userRole === 'teacher');

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>
            {readOnly ? '📢 School Notices' : '📢 Notice Board'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            {readOnly ? 'Notices from school administration and teachers' : 'Post and manage school announcements'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="input-field" style={{ padding: '8px 12px', width: 'auto' }}>
            <option value="">All Categories</option>
            {['General', 'Exam', 'Holiday', 'Fee', 'Event', 'Urgent', 'Homework'].map(c => <option key={c}>{c}</option>)}
          </select>
          {canCreate && (
            <button onClick={() => setShowModal(true)} className="btn-accent" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Plus size={16} /> Post Notice
            </button>
          )}
        </div>
      </div>

      {/* Notice Count */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {Object.entries(CAT_ICONS).map(([cat, icon]) => {
          const count = notices.filter(n => n.category === cat).length;
          if (!count) return null;
          return (
            <button key={cat} onClick={() => setFilterCat(filterCat === cat ? '' : cat)}
              style={{ padding: '5px 12px', borderRadius: '20px', border: `1px solid ${CAT_COLORS[cat]}30`, background: filterCat === cat ? CAT_COLORS[cat] : CAT_COLORS[cat] + '15', color: filterCat === cat ? 'white' : CAT_COLORS[cat], fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
              {icon} {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Notices List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading notices...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '3rem', opacity: 0.2, marginBottom: '12px' }}>📋</div>
          <p style={{ fontWeight: 600 }}>No notices yet</p>
          {canCreate && <p style={{ fontSize: '0.85rem', marginTop: '6px' }}>Post the first notice for your school!</p>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map(notice => (
            <div key={notice._id} className="card" style={{
              borderLeft: `4px solid ${CAT_COLORS[notice.category] || '#3b82f6'}`,
              position: 'relative',
              background: notice.isPinned ? 'var(--surface-color)' : undefined,
              boxShadow: notice.isPinned ? '0 4px 20px rgba(0,0,0,0.1)' : undefined,
            }}>
              {notice.isPinned && (
                <div style={{ position: 'absolute', top: '12px', right: '14px', background: '#ef444420', color: '#ef4444', padding: '2px 8px', borderRadius: '10px', fontSize: '0.65rem', fontWeight: 800 }}>
                  📌 PINNED
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1.2rem' }}>{CAT_ICONS[notice.category] || '📋'}</span>
                  <h3 style={{ fontWeight: 800, fontSize: '1rem' }}>{notice.title}</h3>
                  <span style={{ fontSize: '0.65rem', background: (CAT_COLORS[notice.category] || '#3b82f6') + '20', color: CAT_COLORS[notice.category] || '#3b82f6', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
                    {notice.category}
                  </span>
                  {notice.targetRole !== 'all' && (
                    <span style={{ fontSize: '0.65rem', background: 'rgba(100,116,139,0.1)', color: '#64748b', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
                      For: {notice.targetRole}s
                    </span>
                  )}
                  {notice.targetClass && (
                    <span style={{ fontSize: '0.65rem', background: 'rgba(100,116,139,0.1)', color: '#64748b', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
                      Class {notice.targetClass}
                    </span>
                  )}
                </div>
                {!readOnly && canCreate && (
                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0, marginLeft: '12px' }}>
                    <button onClick={() => togglePin(notice)} title={notice.isPinned ? 'Unpin' : 'Pin'}
                      style={{ padding: '4px 8px', background: notice.isPinned ? 'rgba(239,68,68,0.1)' : 'rgba(100,116,139,0.1)', color: notice.isPinned ? '#ef4444' : '#64748b', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }}>
                      📌
                    </button>
                    <button onClick={() => handleDelete(notice._id)} title="Delete"
                      style={{ padding: '4px 8px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '10px' }}>{notice.content}</p>
              <div style={{ display: 'flex', gap: '12px', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                <span>👤 {notice.createdByName || 'Admin'} ({notice.createdByRole})</span>
                <span>📅 {new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                {notice.expiresAt && <span style={{ color: '#ef4444' }}>⏳ Expires: {new Date(notice.expiresAt).toLocaleDateString('en-IN')}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Post Notice Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}>
          <div style={{ background: 'var(--surface-color)', borderRadius: '16px', padding: '1.5rem', width: '100%', maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>📢 Post New Notice</h3>
              <button onClick={() => setShowModal(false)} style={{ fontSize: '20px', color: 'var(--text-secondary)', cursor: 'pointer', background: 'none', border: 'none' }}>×</button>
            </div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Notice Title *</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="input-field" placeholder="e.g., Annual Examination Schedule" required />
              </div>
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Message *</label>
                <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} className="input-field" rows={4} placeholder="Write your notice here..." required style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input-field">
                    {['General', 'Exam', 'Holiday', 'Fee', 'Event', 'Urgent', 'Homework'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Audience</label>
                  <select value={form.targetRole} onChange={e => setForm(f => ({ ...f, targetRole: e.target.value }))} className="input-field" disabled={userRole === 'teacher'}>
                    <option value="all">Everyone</option>
                    <option value="student">Students Only</option>
                    <option value="teacher">Teachers Only</option>
                  </select>
                </div>
              </div>
              {userRole === 'admin' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Target Class (optional)</label>
                    <select value={form.targetClass} onChange={e => setForm(f => ({ ...f, targetClass: e.target.value }))} className="input-field">
                      <option value="">All Classes</option>
                      {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => <option key={c} value={c}>Class {c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Expires On</label>
                    <input type="date" value={form.expiresAt} onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))} className="input-field" />
                  </div>
                </div>
              )}
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
                <input type="checkbox" checked={form.isPinned} onChange={e => setForm(f => ({ ...f, isPinned: e.target.checked }))} style={{ width: '16px', height: '16px' }} />
                📌 Pin this notice (stays at top)
              </label>
              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn-accent" style={{ flex: 1 }}>{saving ? 'Posting...' : 'Post Notice'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoticesView;
