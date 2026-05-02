import { useState, useEffect } from 'react';
import { Award, Brain, TrendingUp, Download, Search, Plus, RefreshCw } from 'lucide-react';

import { API_BASE_URL as API } from '../apiConfig';

const GRADE = (pct) => {
  if (pct >= 90) return { g: 'A+', cls: 'badge-success', color: '#10b981' };
  if (pct >= 80) return { g: 'A', cls: 'badge-success', color: '#22c55e' };
  if (pct >= 70) return { g: 'B', cls: 'badge-warning', color: '#f59e0b' };
  if (pct >= 60) return { g: 'C', cls: 'badge-warning', color: '#f97316' };
  if (pct >= 33) return { g: 'D', cls: 'badge-danger', color: '#ef4444' };
  return { g: 'F', cls: 'badge-danger', color: '#dc2626' };
};

const ResultsView = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [students, setStudents] = useState([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    studentId: '', examType: 'Midterm', academicYear: '2025-26',
    subjects: [{ subjectName: 'Mathematics', marksObtained: '', totalMarks: 100 }],
  });
  const [stats, setStats] = useState({ avgPct: 0, passRate: 0, topSubject: '—', totalResults: 0 });

  const token = () => localStorage.getItem('token');

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/results`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) {
        setResults(data.data);
        computeStats(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const computeStats = (data) => {
    if (!data.length) return;
    let totalPct = 0, passed = 0;
    const subjectScores = {};
    data.forEach(r => {
      if (!r.subjects || !r.subjects.length) return;
      const obt = r.subjects.reduce((s, sub) => s + (sub.marksObtained || 0), 0);
      const max = r.subjects.reduce((s, sub) => s + (sub.totalMarks || 100), 0);
      const pct = max > 0 ? (obt / max) * 100 : 0;
      totalPct += pct;
      if (pct >= 33) passed++;
      r.subjects.forEach(sub => {
        if (!subjectScores[sub.subjectName]) subjectScores[sub.subjectName] = [];
        subjectScores[sub.subjectName].push((sub.marksObtained / sub.totalMarks) * 100);
      });
    });
    const avgPct = (totalPct / data.length).toFixed(1);
    const passRate = ((passed / data.length) * 100).toFixed(1);
    let topSubject = '—';
    let topAvg = 0;
    Object.entries(subjectScores).forEach(([name, scores]) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      if (avg > topAvg) { topAvg = avg; topSubject = name; }
    });
    setStats({ avgPct, passRate, topSubject, totalResults: data.length });
  };

  const fetchStudents = async () => {
    try {
      const res = await fetch(`${API}/students`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) setStudents(data.data);
    } catch {}
  };

  useEffect(() => { fetchResults(); }, []);

  const addSubject = () => setForm(f => ({ ...f, subjects: [...f.subjects, { subjectName: '', marksObtained: '', totalMarks: 100 }] }));
  const removeSubject = (i) => setForm(f => ({ ...f, subjects: f.subjects.filter((_, idx) => idx !== i) }));
  const updateSubject = (i, key, val) => setForm(f => ({
    ...f,
    subjects: f.subjects.map((s, idx) => idx === i ? { ...s, [key]: val } : s),
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API}/results`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({
          ...form,
          subjects: form.subjects.map(s => ({ ...s, marksObtained: Number(s.marksObtained), totalMarks: Number(s.totalMarks) })),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowModal(false);
        setForm({ studentId: '', examType: 'Midterm', academicYear: '2025-26', subjects: [{ subjectName: 'Mathematics', marksObtained: '', totalMarks: 100 }] });
        fetchResults();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this result record? This action cannot be undone.')) return;
    try {
      const res = await fetch(`${API}/results/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (data.success) {
        fetchResults();
      } else {
        alert(data.message || 'Failed to delete result.');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting result.');
    }
  };

  const filtered = results.filter(r => {
    if (!search) return true;
    const s = r.studentId;
    const name = s ? `${s.firstName} ${s.lastName}`.toLowerCase() : '';
    return name.includes(search.toLowerCase()) || (r.examType || '').toLowerCase().includes(search.toLowerCase());
  });

  const overallGrade = GRADE(stats.avgPct);

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>Academic Performance</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Track student grades and exam results</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={fetchResults} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 14px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={() => { fetchStudents(); setShowModal(true); }} className="btn-accent" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={16} /> Add Result
          </button>
        </div>
      </div>

      {/* Live Stats from DB */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ background: 'var(--primary-blue)', border: 'none', position: 'relative', overflow: 'hidden' }}>
          <Brain style={{ position: 'absolute', right: '-15px', bottom: '-15px', opacity: 0.08 }} size={90} color="white" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={{ color: '#93c5fd', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>Class Average</p>
            <p style={{ color: 'white', fontSize: '1.6rem', fontWeight: 800, marginTop: '6px' }}>{stats.avgPct}%</p>
            <p style={{ color: '#bfdbfe', fontSize: '0.78rem', marginTop: '4px' }}>Grade: {overallGrade.g}</p>
          </div>
        </div>
        <div className="card" style={{ background: 'var(--accent-gold)', border: 'none', position: 'relative', overflow: 'hidden' }}>
          <TrendingUp style={{ position: 'absolute', right: '-15px', bottom: '-15px', opacity: 0.15 }} size={90} color="white" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>Pass Rate</p>
            <p style={{ color: 'white', fontSize: '1.6rem', fontWeight: 800, marginTop: '6px' }}>{stats.passRate}%</p>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.78rem', marginTop: '4px' }}>Top: {stats.topSubject}</p>
          </div>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>Total Results</p>
          <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#3b82f6', marginTop: '6px' }}>{stats.totalResults}</p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '4px' }}>Exam records in DB</p>
        </div>
      </div>

      {/* Results Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
          <h3 style={{ fontWeight: 700 }}>Student Grades</h3>
          <div style={{ position: 'relative', width: '240px' }}>
            <Search style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={14} />
            <input type="text" placeholder="Search student..." value={search} onChange={e => setSearch(e.target.value)} className="input-field" style={{ paddingLeft: '32px', padding: '7px 10px 7px 32px', fontSize: '0.82rem' }} />
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Exam Type</th>
                <th>Academic Year</th>
                <th>Subjects</th>
                <th>Score</th>
                <th>Grade</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading results...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🏆</div>
                    No results yet. Add result records to see them here.
                  </td>
                </tr>
              ) : filtered.map(record => {
                const s = record.studentId;
                const name = s ? `${s.firstName} ${s.lastName}` : 'Unknown';
                const obt = (record.subjects || []).reduce((acc, sub) => acc + (sub.marksObtained || 0), 0);
                const max = (record.subjects || []).reduce((acc, sub) => acc + (sub.totalMarks || 100), 0);
                const pct = max > 0 ? ((obt / max) * 100).toFixed(1) : 0;
                const { g, cls, color } = GRADE(pct);
                return (
                  <tr key={record._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar">{name.charAt(0)}</div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{name}</p>
                          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Class {s?.class || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td>{record.examType}</td>
                    <td>{record.academicYear}</td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {(record.subjects || []).slice(0, 3).map((sub, i) => (
                          <span key={i} style={{ fontSize: '0.65rem', background: 'var(--bg-color)', border: '1px solid var(--border-color)', padding: '1px 6px', borderRadius: '4px' }}>{sub.subjectName}</span>
                        ))}
                        {(record.subjects || []).length > 3 && <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>+{record.subjects.length - 3} more</span>}
                      </div>
                    </td>
                    <td style={{ fontWeight: 700 }}>{obt}/{max} <span style={{ color: 'var(--text-secondary)', fontWeight: 400, fontSize: '0.8rem' }}>({pct}%)</span></td>
                    <td><span className={`badge ${cls}`} style={{ fontWeight: 800 }}>{g}</span></td>
                    <td>
                      <button onClick={() => handleDelete(record._id)} style={{ padding: '4px 10px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Result Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}>
          <div style={{ background: 'var(--surface-color)', borderRadius: '16px', padding: '1.5rem', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>Add Exam Result</h3>
              <button onClick={() => setShowModal(false)} style={{ fontSize: '20px', color: 'var(--text-secondary)', cursor: 'pointer' }}>×</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Student *</label>
                <select value={form.studentId} onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} className="input-field" required>
                  <option value="">Select Student</option>
                  {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} — Class {s.class}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Exam Type *</label>
                  <select value={form.examType} onChange={e => setForm(f => ({ ...f, examType: e.target.value }))} className="input-field">
                    {['Unit Test 1','Unit Test 2','Half Yearly','Midterm','Annual','Pre-Board'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Academic Year</label>
                  <input value={form.academicYear} onChange={e => setForm(f => ({ ...f, academicYear: e.target.value }))} className="input-field" placeholder="2025-26" />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Subjects & Marks</label>
                  <button type="button" onClick={addSubject} style={{ fontSize: '0.72rem', color: 'var(--accent-gold)', background: 'none', border: 'none', fontWeight: 700, cursor: 'pointer' }}>+ Add Subject</button>
                </div>
                {form.subjects.map((sub, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px auto', gap: '6px', marginBottom: '6px', alignItems: 'center' }}>
                    <input value={sub.subjectName} onChange={e => updateSubject(i, 'subjectName', e.target.value)} className="input-field" placeholder="Subject name" style={{ fontSize: '0.82rem', padding: '6px 10px' }} required />
                    <input type="number" value={sub.marksObtained} onChange={e => updateSubject(i, 'marksObtained', e.target.value)} className="input-field" placeholder="Obt." style={{ fontSize: '0.82rem', padding: '6px 8px' }} required />
                    <input type="number" value={sub.totalMarks} onChange={e => updateSubject(i, 'totalMarks', e.target.value)} className="input-field" placeholder="Max" style={{ fontSize: '0.82rem', padding: '6px 8px' }} required />
                    {form.subjects.length > 1 && (
                      <button type="button" onClick={() => removeSubject(i)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', padding: '0 4px' }}>×</button>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn-accent" style={{ flex: 1 }}>{saving ? 'Saving...' : 'Save Result'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsView;
