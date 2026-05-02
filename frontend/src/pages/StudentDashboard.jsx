import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Award, Bell, User, LogOut, ChevronLeft, ChevronRight, DollarSign, Calendar } from 'lucide-react';
import NoticesView from './NoticesView';

import { API_BASE_URL as API } from '../apiConfig';
const token = () => localStorage.getItem('token');

const StudentHome = ({ user }) => {
  const [profile, setProfile] = useState(null);
  const [results, setResults] = useState([]);
  const [notices, setNotices] = useState([]);
  const [fees, setFees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const headers = { Authorization: `Bearer ${token()}` };
        const [resRes, noticeRes, feeRes, attRes] = await Promise.all([
          fetch(`${API}/results`, { headers }),
          fetch(`${API}/notices`, { headers }),
          fetch(`${API}/fees`, { headers }),
          fetch(`${API}/attendance`, { headers }),
        ]);
        const resData = await resRes.json();
        const noticeData = await noticeRes.json();
        const feeData = await feeRes.json();
        const attData = await attRes.json();
        if (resData.success) setResults(resData.data.slice(0, 3));
        if (noticeData.success) setNotices(noticeData.data.slice(0, 5));
        if (feeData.success) setFees(feeData.data.filter(f => f.status === 'Pending').slice(0, 3));
        if (attData.success) setAttendance(attData.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const CAT_COLORS = { General: '#3b82f6', Exam: '#8b5cf6', Holiday: '#10b981', Fee: '#f59e0b', Event: '#ec4899', Urgent: '#ef4444', Homework: '#14b8a6' };

  return (
    <div className="animate-fade-in">
      {/* Welcome Banner */}
      <div style={{ background: 'linear-gradient(135deg, var(--primary-blue), #1e40af)', borderRadius: '16px', padding: '1.5rem', marginBottom: '1.5rem', color: 'white', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: '-20px', bottom: '-20px', fontSize: '80px', opacity: 0.07 }}>🎓</div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{ fontSize: '0.78rem', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Student Portal</p>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>Welcome, {user.name.split(' ')[0]}! 👋</h2>
          <p style={{ opacity: 0.75, fontSize: '0.85rem' }}>Class {user.assignedClass}-{user.assignedSection || 'A'} · Login ID: <strong>{user.loginId}</strong></p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Recent Notices */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>📢 Recent Notices</h3>
            <Link to="/dashboard/notices" style={{ fontSize: '0.75rem', color: 'var(--primary-blue)', fontWeight: 700 }}>View All →</Link>
          </div>
          {loading ? <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Loading...</p> :
            notices.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-secondary)' }}>
                <div style={{ fontSize: '2rem', opacity: 0.3, marginBottom: '8px' }}>📋</div>
                <p style={{ fontSize: '0.85rem' }}>No notices yet</p>
              </div>
            ) : notices.map(n => (
              <div key={n._id} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '8px', borderLeft: `3px solid ${CAT_COLORS[n.category] || '#3b82f6'}` }}>
                {n.isPinned && <span style={{ fontSize: '0.6rem', background: '#ef444420', color: '#ef4444', padding: '1px 6px', borderRadius: '10px', fontWeight: 700, marginBottom: '4px', display: 'inline-block' }}>📌 PINNED</span>}
                <p style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '2px' }}>{n.title}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  By {n.createdByName || 'Admin'} · {new Date(n.createdAt).toLocaleDateString('en-IN')}
                </p>
              </div>
            ))
          }
        </div>

        {/* Recent Results */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>🏆 My Performance</h3>
            <Link to="/dashboard/results" style={{ fontSize: '0.75rem', color: 'var(--primary-blue)', fontWeight: 700 }}>View All →</Link>
          </div>
          {loading ? <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Loading...</p> :
            results.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-secondary)' }}>
                <div style={{ fontSize: '2rem', opacity: 0.3, marginBottom: '8px' }}>📊</div>
                <p style={{ fontSize: '0.85rem' }}>No results yet</p>
              </div>
            ) : results.map(r => {
              const obt = (r.subjects || []).reduce((s, sub) => s + (sub.marksObtained || 0), 0);
              const max = (r.subjects || []).reduce((s, sub) => s + (sub.totalMarks || 100), 0);
              const pct = max > 0 ? ((obt / max) * 100).toFixed(1) : 0;
              const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 33 ? 'D' : 'F';
              const gColor = pct >= 70 ? '#10b981' : pct >= 33 ? '#f59e0b' : '#ef4444';
              return (
                <div key={r._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '8px' }}>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '0.85rem' }}>{r.examType}</p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{r.academicYear} · {obt}/{max} marks</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '1.1rem', fontWeight: 800, color: gColor }}>{grade}</p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{pct}%</p>
                  </div>
                </div>
              );
            })
          }
        </div>

        {/* Pending Fees */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>💰 Pending Fees</h3>
            <Link to="/dashboard/fees" style={{ fontSize: '0.75rem', color: 'var(--primary-blue)', fontWeight: 700 }}>View All →</Link>
          </div>
          {loading ? <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Loading...</p> :
            fees.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-secondary)' }}>
                <p style={{ fontSize: '0.85rem' }}>No pending fees. You're all caught up! 🎉</p>
              </div>
            ) : fees.map(f => (
              <div key={f._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '8px', border: '1px solid #fca5a5', background: '#fef2f2', marginBottom: '8px' }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.85rem', color: '#b91c1c' }}>{f.feeType} Fee</p>
                  <p style={{ fontSize: '0.75rem', color: '#ef4444' }}>Due: {f.dueDate ? new Date(f.dueDate).toLocaleDateString('en-IN') : 'N/A'}</p>
                </div>
                <div>
                  <p style={{ fontSize: '1rem', fontWeight: 800, color: '#b91c1c' }}>₹{f.amount.toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))
          }
        </div>
        {/* Recent Attendance */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>📅 Recent Attendance</h3>
            <Link to="/dashboard/attendance" style={{ fontSize: '0.75rem', color: 'var(--primary-blue)', fontWeight: 700 }}>View All →</Link>
          </div>
          {loading ? <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Loading...</p> :
            attendance.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-secondary)' }}>
                <p style={{ fontSize: '0.85rem' }}>No attendance records found.</p>
              </div>
            ) : attendance.map(a => (
              <div key={a._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '8px' }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.85rem' }}>{new Date(a.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                </div>
                <div>
                  <span className={`badge ${a.status === 'Present' ? 'badge-success' : a.status === 'Absent' ? 'badge-danger' : 'badge-warning'}`}>
                    {a.status}
                  </span>
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
};

const MyResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/results`, { headers: { Authorization: `Bearer ${token()}` } })
      .then(r => r.json()).then(d => { if (d.success) setResults(d.data); }).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>My Exam Results</h2>
      {loading ? <p>Loading...</p> : results.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '3rem', opacity: 0.3, marginBottom: '12px' }}>📊</div>
          <p>No results published yet. Check back later!</p>
        </div>
      ) : results.map(r => {
        const obt = (r.subjects || []).reduce((s, sub) => s + (sub.marksObtained || 0), 0);
        const max = (r.subjects || []).reduce((s, sub) => s + (sub.totalMarks || 100), 0);
        const pct = max > 0 ? ((obt / max) * 100).toFixed(1) : 0;
        const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 33 ? 'D' : 'F';
        const gColor = pct >= 70 ? '#10b981' : pct >= 33 ? '#f59e0b' : '#ef4444';
        return (
          <div key={r._id} className="card" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontWeight: 800, fontSize: '1.1rem' }}>{r.examType}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{r.academicYear}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '2rem', fontWeight: 900, color: gColor }}>{grade}</p>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{obt}/{max} ({pct}%)</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '8px' }}>
              {(r.subjects || []).map((sub, i) => {
                const subPct = sub.totalMarks > 0 ? ((sub.marksObtained / sub.totalMarks) * 100).toFixed(0) : 0;
                return (
                  <div key={i} style={{ padding: '8px 12px', background: 'var(--bg-color)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{sub.subjectName}</span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 800, color: subPct >= 33 ? '#10b981' : '#ef4444' }}>{sub.marksObtained}/{sub.totalMarks}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const MyFees = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/fees`, { headers: { Authorization: `Bearer ${token()}` } })
      .then(r => r.json()).then(d => { if (d.success) setFees(d.data); }).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>My Fees</h2>
      {loading ? <p>Loading...</p> : fees.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '3rem', opacity: 0.3, marginBottom: '12px' }}>💰</div>
          <p>No fee records found.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Fee Type</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {fees.map(f => (
                <tr key={f._id}>
                  <td style={{ fontWeight: 600 }}>{f.feeType}</td>
                  <td style={{ fontWeight: 800 }}>₹{f.amount.toLocaleString('en-IN')}</td>
                  <td>{f.dueDate ? new Date(f.dueDate).toLocaleDateString('en-IN') : '—'}</td>
                  <td>
                    <span className={`badge ${f.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>{f.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const MyAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/attendance`, { headers: { Authorization: `Bearer ${token()}` } })
      .then(r => r.json()).then(d => { if (d.success) setAttendance(d.data); }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const present = attendance.filter(a => a.status === 'Present').length;
  const total = attendance.length;
  const rate = total > 0 ? ((present / total) * 100).toFixed(1) : 0;

  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>My Attendance</h2>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ flex: 1, borderLeft: '4px solid var(--primary-blue)' }}>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Total Classes</p>
          <p style={{ fontSize: '1.6rem', fontWeight: 800 }}>{total}</p>
        </div>
        <div className="card" style={{ flex: 1, borderLeft: '4px solid #10b981' }}>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Classes Attended</p>
          <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10b981' }}>{present}</p>
        </div>
        <div className="card" style={{ flex: 1, borderLeft: '4px solid #f59e0b' }}>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Attendance Rate</p>
          <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f59e0b' }}>{rate}%</p>
        </div>
      </div>
      {loading ? <p>Loading...</p> : attendance.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '3rem', opacity: 0.3, marginBottom: '12px' }}>📅</div>
          <p>No attendance records found.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map(a => (
                <tr key={a._id}>
                  <td style={{ fontWeight: 600 }}>{new Date(a.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
                  <td>
                    <span className={`badge ${a.status === 'Present' ? 'badge-success' : a.status === 'Absent' ? 'badge-danger' : 'badge-warning'}`}>{a.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const StudentDashboard = ({ user, setUser }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const navLinks = [
    { name: 'Home', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { name: 'My Results', path: '/dashboard/results', icon: <Award size={18} /> },
    { name: 'My Attendance', path: '/dashboard/attendance', icon: <Calendar size={18} /> },
    { name: 'My Fees', path: '/dashboard/fees', icon: <DollarSign size={18} /> },
    { name: 'Notices', path: '/dashboard/notices', icon: <Bell size={18} /> },
    { name: 'My Profile', path: '/dashboard/profile', icon: <User size={18} /> },
  ];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar" style={{ width: collapsed ? '64px' : '220px', transition: 'width 0.3s ease', overflow: 'hidden', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: collapsed ? 0 : '10px', marginBottom: '1.5rem', paddingLeft: collapsed ? '8px' : '2px' }}>
          <div style={{ width: '36px', height: '36px', background: 'var(--accent-gold)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '0.75rem', flexShrink: 0 }}>APJ</div>
          {!collapsed && <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'white', whiteSpace: 'nowrap' }}>Student <span style={{ color: 'var(--accent-gold)' }}>Portal</span></h2>}
        </div>

        <button onClick={() => setCollapsed(c => !c)} style={{ position: 'absolute', top: '16px', right: collapsed ? '14px' : '12px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '6px', padding: '4px 6px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {!collapsed && (
          <div style={{ marginBottom: '12px', padding: '10px 12px', background: 'rgba(212,175,55,0.1)', borderRadius: '8px', border: '1px solid rgba(212,175,55,0.2)' }}>
            <p style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '2px' }}>Class</p>
            <p style={{ fontWeight: 700, color: 'var(--accent-gold)', fontSize: '0.9rem' }}>{user.assignedClass}-{user.assignedSection || 'A'}</p>
          </div>
        )}

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
          {navLinks.map(link => {
            const isActive = location.pathname === link.path;
            return (
              <Link key={link.name} to={link.path} title={collapsed ? link.name : ''}
                style={{ padding: collapsed ? '10px' : '9px 12px', borderRadius: '8px', color: isActive ? 'var(--accent-gold)' : '#cbd5e1', background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent', display: 'flex', alignItems: 'center', gap: collapsed ? 0 : '10px', fontWeight: isActive ? 700 : 500, fontSize: '0.85rem', transition: '0.2s', justifyContent: collapsed ? 'center' : 'flex-start', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                {link.icon}{!collapsed && link.name}
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto' }}>
          {!collapsed && (
            <div style={{ marginBottom: '8px', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '3px' }}>Student</p>
              <p style={{ fontWeight: 700, color: 'white', fontSize: '0.85rem' }}>{user.name}</p>
              <p style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '1px' }}>ID: {user.loginId}</p>
              <span style={{ fontSize: '0.65rem', background: 'rgba(59,130,246,0.15)', color: '#3b82f6', padding: '1px 8px', borderRadius: '10px', fontWeight: 700 }}>Student</span>
            </div>
          )}
          <button onClick={handleLogout} title="Logout"
            style={{ width: '100%', padding: collapsed ? '10px' : '9px 12px', borderRadius: '8px', color: '#ef4444', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', gap: collapsed ? 0 : '10px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <LogOut size={18} />{!collapsed && 'Logout'}
          </button>
        </div>
      </aside>

      <main className="main-content" style={{ padding: 0, display: 'flex', flexDirection: 'column' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', background: 'var(--surface-color)', position: 'sticky', top: 0, zIndex: 100 }}>
          <div>
            <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary-blue)' }}>Hello, {user.name.split(' ')[0]}! 🎓</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>APJ Abdul Kalam Education Home — Student Portal</p>
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', background: 'var(--bg-color)', padding: '3px 10px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
          </div>
        </header>
        <div style={{ padding: '1.5rem', flex: 1, overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<StudentHome user={user} />} />
            <Route path="/results" element={<MyResults />} />
            <Route path="/attendance" element={<MyAttendance />} />
            <Route path="/fees" element={<MyFees />} />
            <Route path="/notices" element={<NoticesView userRole="student" readOnly />} />
            <Route path="/profile" element={
              <div className="animate-fade-in card">
                <h2 style={{ fontWeight: 800, marginBottom: '1rem' }}>My Profile</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {[
                    ['Full Name', user.name],
                    ['Login ID', user.loginId],
                    ['Class', `${user.assignedClass}-${user.assignedSection || 'A'}`],
                    ['Role', 'Student'],
                  ].map(([label, val]) => (
                    <div key={label} style={{ padding: '12px', background: 'var(--bg-color)', borderRadius: '8px' }}>
                      <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>{label}</p>
                      <p style={{ fontWeight: 700 }}>{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            } />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
