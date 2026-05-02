import { useState } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Calendar, MessageSquare, LogOut, LayoutDashboard,
  MessageCircle, Bell, ChevronLeft, ChevronRight
} from 'lucide-react';
import AttendanceView from './AttendanceView';
import WhatsAppView from './WhatsAppView';
import AiChatView from './AiChatView';
import NoticesView from './NoticesView';

import { API_BASE_URL as API } from '../apiConfig';
const token = () => localStorage.getItem('token');

const TeacherHome = ({ user }) => {
  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Teacher Dashboard</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Class {user.assignedClass}-{user.assignedSection || 'A'} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Quick Info Card */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Your Class', value: `Class ${user.assignedClass}-${user.assignedSection || ''}`, icon: '🏫', color: 'var(--primary-blue)' },
          { label: 'Login ID', value: user.loginId, icon: '🪪', color: '#8b5cf6' },
          { label: 'Role', value: 'Class Teacher', icon: '👨‍🏫', color: 'var(--accent-gold)' },
          { label: 'Status', value: 'Active', icon: '✅', color: '#10b981' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ borderLeft: `4px solid ${s.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>{s.label}</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 800, color: s.color, marginTop: '4px' }}>{s.value}</p>
              </div>
              <span style={{ fontSize: '1.5rem' }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>⚡ Quick Actions</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        {[
          { label: 'Mark Attendance', path: '/dashboard/attendance', icon: '📅', color: '#1e3a8a' },
          { label: 'Send Notice', path: '/dashboard/notices', icon: '📢', color: '#ef4444' },
          { label: 'WhatsApp Parents', path: '/dashboard/whatsapp', icon: '💬', color: '#25d366' },
          { label: 'AI Assistant', path: '/dashboard/ai', icon: '🤖', color: '#8b5cf6' },
        ].map(ql => (
          <Link key={ql.path} to={ql.path} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem 1rem', textAlign: 'center', borderTop: `3px solid ${ql.color}`, cursor: 'pointer' }}>
              <span style={{ fontSize: '2rem', marginBottom: '8px' }}>{ql.icon}</span>
              <span style={{ fontWeight: 700, fontSize: '0.88rem', color: ql.color }}>{ql.label}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

const TeacherDashboard = ({ user, setUser }) => {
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
    { name: 'Attendance', path: '/dashboard/attendance', icon: <Calendar size={18} /> },
    { name: 'Notices', path: '/dashboard/notices', icon: <Bell size={18} /> },
    { name: 'WhatsApp', path: '/dashboard/whatsapp', icon: <MessageCircle size={18} /> },
    { name: 'AI Assistant', path: '/dashboard/ai', icon: <MessageSquare size={18} /> },
  ];

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar" style={{ width: collapsed ? '64px' : '220px', transition: 'width 0.3s ease', overflow: 'hidden', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: collapsed ? 0 : '10px', marginBottom: '1.5rem', paddingLeft: collapsed ? '8px' : '2px' }}>
          <div style={{ width: '36px', height: '36px', background: 'var(--accent-gold)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '0.75rem', flexShrink: 0 }}>APJ</div>
          {!collapsed && <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'white', whiteSpace: 'nowrap' }}>Teacher <span style={{ color: 'var(--accent-gold)' }}>Portal</span></h2>}
        </div>

        <button onClick={() => setCollapsed(c => !c)} style={{ position: 'absolute', top: '16px', right: collapsed ? '14px' : '12px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '6px', padding: '4px 6px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {!collapsed && (
          <div style={{ marginBottom: '12px', padding: '10px 12px', background: 'rgba(212,175,55,0.1)', borderRadius: '8px', border: '1px solid rgba(212,175,55,0.2)' }}>
            <p style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '2px' }}>Class Teacher</p>
            <p style={{ fontWeight: 700, color: 'var(--accent-gold)', fontSize: '0.88rem' }}>Class {user.assignedClass}-{user.assignedSection || 'A'}</p>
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
              <p style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '3px' }}>Logged in as</p>
              <p style={{ fontWeight: 700, color: 'white', fontSize: '0.85rem' }}>{user.name}</p>
              <p style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '1px' }}>ID: {user.loginId}</p>
              <span style={{ fontSize: '0.65rem', background: 'rgba(212,175,55,0.15)', color: 'var(--accent-gold)', padding: '1px 8px', borderRadius: '10px', fontWeight: 700 }}>Teacher</span>
            </div>
          )}
          <button onClick={handleLogout} title="Logout"
            style={{ width: '100%', padding: collapsed ? '10px' : '9px 12px', borderRadius: '8px', color: '#ef4444', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', gap: collapsed ? 0 : '10px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <LogOut size={18} />{!collapsed && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" style={{ padding: 0, display: 'flex', flexDirection: 'column' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', background: 'var(--surface-color)', position: 'sticky', top: 0, zIndex: 100 }}>
          <div>
            <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary-blue)' }}>Welcome, {user.name.split(' ')[0]}! 👋</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>APJ Abdul Kalam Education Home — Teacher Portal</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', background: 'var(--bg-color)', padding: '3px 10px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
            </div>
            <div style={{ width: '34px', height: '34px', background: 'linear-gradient(135deg, var(--primary-blue), var(--accent-gold))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800 }}>
              {user.name.charAt(0)}
            </div>
          </div>
        </header>
        <div style={{ padding: '1.5rem', flex: 1, overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<TeacherHome user={user} />} />
            <Route path="/attendance" element={<AttendanceView />} />
            <Route path="/notices" element={<NoticesView userRole="teacher" />} />
            <Route path="/whatsapp" element={<WhatsAppView />} />
            <Route path="/ai" element={<AiChatView />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default TeacherDashboard;
