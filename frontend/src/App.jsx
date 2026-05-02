import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import './index.css';

const App = () => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  });

  const handleSetUser = (userData) => {
    setUser(userData);
    if (userData) localStorage.setItem('user', JSON.stringify(userData));
    else { localStorage.removeItem('user'); localStorage.removeItem('token'); }
  };

  const getDashboard = () => {
    if (!user) return <Navigate to="/login" replace />;
    if (user.role === 'admin') return <AdminDashboard user={user} setUser={handleSetUser} />;
    if (user.role === 'teacher') return <TeacherDashboard user={user} setUser={handleSetUser} />;
    if (user.role === 'student') return <StudentDashboard user={user} setUser={handleSetUser} />;
    
    // If role is invalid, clear storage to prevent redirect loop
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/login';
    return null;
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login setUser={handleSetUser} />} />
        <Route path="/dashboard/*" element={getDashboard()} />
        <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
        <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </Router>
  );
};

export default App;
