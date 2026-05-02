import { useNavigate, Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  Users, Calendar, DollarSign, Award, MessageSquare, LogOut,
  LayoutDashboard, UserCheck, Settings, ClipboardList, FileText,
  Map, MessageCircle, ChevronLeft, ChevronRight, Bell
} from 'lucide-react';

import StudentsView from './StudentsView';
import TeachersView from './TeachersView';
import AttendanceView from './AttendanceView';
import FeesView from './FeesView';
import ResultsView from './ResultsView';
import AiChatView from './AiChatView';
import SettingsView from './SettingsView';
import AdmitCardView from './AdmitCardView';
import MarksheetView from './MarksheetView';
import SeatingPlanView from './SeatingPlanView';
import WhatsAppView from './WhatsAppView';
import NoticesView from './NoticesView';

import { useState, useEffect } from 'react';

import { DASHBOARD_API } from '../apiConfig';

const Overview = () => {
  const [stats, setStats] = useState({
    studentCount: 0, teacherCount: 0, attendanceRate: 0,
    totalFeesCollected: 0, totalFeesPending: 0,
    presentToday: 0, absentToday: 0, recentStudents: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${DASHBOARD_API}/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) setStats(data.data);
      } catch (err) {
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const quickLinks = [
    { label: 'Generate Admit Card', path: '/dashboard/admit-card', icon: '🪪', color: '#1e3a8a' },
    { label: 'Create Marksheet', path: '/dashboard/marksheet', icon: '📊', color: '#059669' },
    { label: 'Seating Plan', path: '/dashboard/seating-plan', icon: '🗺️', color: '#7c3aed' },
    { label: 'WhatsApp Center', path: '/dashboard/whatsapp', icon: '💬', color: '#25d366' },
  ];

  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>Dashboard Overview</h2>

      {/* Live Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <StatCard label="Total Students" value={loading ? '...' : stats.studentCount} color="var(--primary-blue)" icon="👥" />
        <StatCard label="Present Today" value={loading ? '...' : stats.presentToday} color="#10b981" icon="✅" />
        <StatCard label="Fee Collected" value={loading ? '...' : `₹${(stats.totalFeesCollected || 0).toLocaleString('en-IN')}`} color="var(--accent-gold)" icon="💰" />
        <StatCard label="Active Teachers" value={loading ? '...' : stats.teacherCount} color="#8b5cf6" icon="👨‍🏫" />
      </div>

      {/* Quick Links */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>⚡ Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          {quickLinks.map(ql => (
            <Link key={ql.path} to={ql.path} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem 1rem', textAlign: 'center', borderTop: `3px solid ${ql.color}`, cursor: 'pointer' }}>
                <span style={{ fontSize: '2rem', marginBottom: '8px' }}>{ql.icon}</span>
                <span style={{ fontWeight: 700, fontSize: '0.88rem', color: ql.color }}>{ql.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>Recently Added Students</h3>
          {loading ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Loading...</p>
          ) : stats.recentStudents && stats.recentStudents.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {stats.recentStudents.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', background: 'rgba(0,0,0,0.02)', borderRadius: '8px' }}>
                  <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>{(s.firstName || '?').charAt(0)}</div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{s.firstName} {s.lastName}</p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Class {s.class}-{s.section} · Added {new Date(s.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px', opacity: 0.3 }}>👥</div>
              <p style={{ fontSize: '0.85rem' }}>No students yet. <Link to="/dashboard/students" style={{ color: 'var(--primary-blue)', fontWeight: 700 }}>Add the first student →</Link></p>
            </div>
          )}
        </div>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>Fee Summary</h3>
          {loading ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Loading...</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Total Collected', value: `₹${(stats.totalFeesCollected || 0).toLocaleString('en-IN')}`, color: '#10b981', pct: stats.totalFeesCollected > 0 ? Math.round((stats.totalFeesCollected / (stats.totalFeesCollected + stats.totalFeesPending)) * 100) : 0 },
                { label: 'Pending Dues', value: `₹${(stats.totalFeesPending || 0).toLocaleString('en-IN')}`, color: '#ef4444', pct: stats.totalFeesPending > 0 ? Math.round((stats.totalFeesPending / (stats.totalFeesCollected + stats.totalFeesPending)) * 100) : 0 },
                { label: 'Today Attendance', value: `${stats.presentToday} Present / ${stats.absentToday} Absent`, color: '#3b82f6', pct: stats.presentToday + stats.absentToday > 0 ? Math.round((stats.presentToday / (stats.presentToday + stats.absentToday)) * 100) : 0 },
              ].map((item, i) => (
                <div key={i} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <p style={{ fontSize: '0.8rem', fontWeight: 600, color: item.color }}>{item.label}</p>
                    <p style={{ fontSize: '0.85rem', fontWeight: 700 }}>{item.value}</p>
                  </div>
                  <div style={{ width: '100%', background: 'var(--bg-color)', borderRadius: '4px', height: '4px' }}>
                    <div style={{ width: `${item.pct}%`, background: item.color, height: '4px', borderRadius: '4px', transition: 'width 0.6s ease' }} />
                  </div>
                  <p style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: '3px', textAlign: 'right' }}>{item.pct}%</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function StatCard({ label, value, color, icon }) {
  return (
    <div className="card" style={{ borderLeft: `4px solid ${color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginBottom: '6px' }}>{label}</p>
          <p style={{ fontSize: '1.8rem', fontWeight: 800, color }}>{value}</p>
        </div>
        <span style={{ fontSize: '1.8rem' }}>{icon}</span>
      </div>
    </div>
  );
}

const AdminDashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const navLinks = [
    { name: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { name: 'Students', path: '/dashboard/students', icon: <Users size={18} /> },
    { name: 'Teachers', path: '/dashboard/teachers', icon: <UserCheck size={18} /> },
    { name: 'Attendance', path: '/dashboard/attendance', icon: <Calendar size={18} /> },
    { name: 'Fees', path: '/dashboard/fees', icon: <DollarSign size={18} /> },
    { name: 'Results', path: '/dashboard/results', icon: <Award size={18} /> },
    { name: 'Notices', path: '/dashboard/notices', icon: <Bell size={18} /> },
    { name: 'AI Assistant', path: '/dashboard/ai', icon: <MessageSquare size={18} /> },
    { divider: true, label: 'Tools' },
    { name: 'Admit Card', path: '/dashboard/admit-card', icon: <ClipboardList size={18} /> },
    { name: 'Marksheet', path: '/dashboard/marksheet', icon: <FileText size={18} /> },
    { name: 'Seating Plan', path: '/dashboard/seating-plan', icon: <Map size={18} /> },
    { name: 'WhatsApp', path: '/dashboard/whatsapp', icon: <MessageCircle size={18} /> },
    { divider: true, label: 'System' },
    { name: 'Settings', path: '/dashboard/settings', icon: <Settings size={18} /> },
  ];

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar" style={{ width: collapsed ? '64px' : '240px', transition: 'width 0.3s ease', overflow: 'hidden', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: collapsed ? 0 : '10px', marginBottom: '1.5rem', paddingLeft: collapsed ? '8px' : '2px', transition: '0.3s' }}>
          <div style={{ width: '36px', height: '36px', background: 'var(--accent-gold)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '0.75rem', flexShrink: 0, boxShadow: '0 4px 12px rgba(212,175,55,0.3)' }}>APJ</div>
          {!collapsed && <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'white', whiteSpace: 'nowrap' }}>School <span style={{ color: 'var(--accent-gold)' }}>AI</span></h2>}
        </div>

        <button onClick={() => setCollapsed(c => !c)} style={{ position: 'absolute', top: '16px', right: collapsed ? '14px' : '12px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '6px', padding: '4px 6px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
          {navLinks.map((link, i) => {
            if (link.divider) {
              return !collapsed ? (
                <div key={i} style={{ marginTop: '12px', marginBottom: '4px' }}>
                  <p style={{ fontSize: '0.58rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', paddingLeft: '12px' }}>{link.label}</p>
                </div>
              ) : <div key={i} style={{ height: '12px', borderTop: '1px solid rgba(255,255,255,0.05)', margin: '6px 0' }} />;
            }
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                title={collapsed ? link.name : ''}
                style={{ padding: collapsed ? '10px' : '9px 12px', borderRadius: '8px', color: isActive ? 'var(--accent-gold)' : '#cbd5e1', background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent', display: 'flex', alignItems: 'center', gap: collapsed ? 0 : '10px', fontWeight: isActive ? 700 : 500, fontSize: '0.85rem', transition: '0.2s', justifyContent: collapsed ? 'center' : 'flex-start', whiteSpace: 'nowrap', overflow: 'hidden' }}
              >
                {link.icon}
                {!collapsed && link.name}
              </Link>
            );
          })}
        </nav>

        {/* User info */}
        <div style={{ marginTop: 'auto' }}>
          {!collapsed && (
            <div style={{ marginBottom: '8px', padding: '10px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#94a3b8', marginBottom: '3px' }}>Logged in as</p>
              <p style={{ fontWeight: 700, color: 'white', fontSize: '0.88rem' }}>{user.name}</p>
              <span style={{ fontSize: '0.65rem', background: 'rgba(16,185,129,0.15)', color: '#10b981', padding: '1px 8px', borderRadius: '10px', fontWeight: 700 }}>{user.role}</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            title="Logout"
            style={{ width: '100%', padding: collapsed ? '10px' : '9px 12px', borderRadius: '8px', color: '#ef4444', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', gap: collapsed ? 0 : '10px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', justifyContent: collapsed ? 'center' : 'flex-start', transition: '0.2s' }}
          >
            <LogOut size={18} />
            {!collapsed && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" style={{ padding: 0, display: 'flex', flexDirection: 'column' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', background: 'var(--surface-color)', position: 'sticky', top: 0, zIndex: 100 }}>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-blue)' }}>Welcome back, {user.name.split(' ')[0]}! 👋</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>APJ Abdul Kalam Education Home — AI School Management</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', background: 'var(--bg-color)', padding: '4px 10px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, var(--primary-blue), var(--accent-gold))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800 }}>
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        <div style={{ padding: '1.5rem', flex: 1, overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/students" element={<StudentsView />} />
            <Route path="/teachers" element={<TeachersView />} />
            <Route path="/attendance" element={<AttendanceView />} />
            <Route path="/fees" element={<FeesView />} />
            <Route path="/results" element={<ResultsView />} />
            <Route path="/notices" element={<NoticesView userRole="admin" />} />
            <Route path="/ai" element={<AiChatView />} />
            <Route path="/admit-card" element={<AdmitCardView />} />
            <Route path="/marksheet" element={<MarksheetView />} />
            <Route path="/seating-plan" element={<SeatingPlanView />} />
            <Route path="/whatsapp" element={<WhatsAppView />} />
            <Route path="/settings" element={<SettingsView />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
