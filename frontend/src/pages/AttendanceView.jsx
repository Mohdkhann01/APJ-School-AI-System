import { useState, useEffect } from 'react';
import { Calendar, Check, X, Search, Plus, ChevronDown } from 'lucide-react';

import { API_BASE_URL as API } from '../apiConfig';

const AttendanceView = () => {
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState({ present: 0, absent: 0 });
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterClass, setFilterClass] = useState('');
  const [marking, setMarking] = useState(null); // student id being marked

  const token = () => localStorage.getItem('token');

  const [students, setStudents] = useState([]);

  const fetchAttendanceAndStudents = async () => {
    setLoading(true);
    try {
      let url = `${API}/attendance?date=${selectedDate}`;
      if (filterClass) url += `&class=${filterClass}`;

      const [attRes, dashRes, stuRes] = await Promise.all([
        fetch(url, { headers: { Authorization: `Bearer ${token()}` } }),
        fetch(`${API}/dashboard/stats`, { headers: { Authorization: `Bearer ${token()}` } }),
        fetch(`${API}/students`, { headers: { Authorization: `Bearer ${token()}` } }),
      ]);
      const attData = await attRes.json();
      const dashData = await dashRes.json();
      const stuData = await stuRes.json();

      if (attData.success) {
        setAttendance(attData.data);
        setSummary(attData.summary || { present: 0, absent: 0 });
      }
      if (dashData.success) setTotalStudents(dashData.data.studentCount);
      if (stuData.success) setStudents(stuData.data);
    } catch (err) {
      console.error('Error fetching attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAttendanceAndStudents(); }, [selectedDate, filterClass]);

  const markStatus = async (studentId, cls, section, status) => {
    setMarking(studentId);
    try {
      await fetch(`${API}/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ studentId, class: cls, section, status, date: selectedDate }),
      });
      await fetchAttendanceAndStudents();
    } catch (err) {
      console.error('Error marking attendance:', err);
    } finally {
      setMarking(null);
    }
  };

  const handleDelete = async (studentId) => {
    if (!window.confirm('Clear attendance record for this date?')) return;
    try {
      const record = attendance.find(a => a.studentId && a.studentId._id === studentId);
      if (record) {
        await fetch(`${API}/attendance/${record._id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token()}` },
        });
        await fetchAttendanceAndStudents();
      }
    } catch (err) {
      console.error('Error deleting attendance:', err);
    }
  };

  // Merge students with attendance records
  const getMergedRecords = () => {
    let filteredStudents = students;
    if (filterClass) {
      filteredStudents = students.filter(s => s.class === filterClass);
    }
    
    return filteredStudents.map(student => {
      const record = attendance.find(a => a.studentId && a.studentId._id === student._id);
      return {
        _id: student._id, // use student id for key
        studentId: student,
        status: record ? record.status : 'Not Marked',
      };
    });
  };

  const mergedRecords = getMergedRecords();
  const attendanceRate = mergedRecords.length > 0 && summary.present > 0
    ? ((summary.present / (summary.present + summary.absent)) * 100).toFixed(1)
    : 0;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>Attendance Tracking</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Mark and monitor daily student attendance</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="input-field"
            style={{ padding: '8px 12px', width: 'auto' }}
          />
          <select
            value={filterClass}
            onChange={e => setFilterClass(e.target.value)}
            className="input-field"
            style={{ padding: '8px 12px', width: 'auto' }}
          >
            <option value="">All Classes</option>
            {[...new Set(students.map(s => s.class))].filter(Boolean).sort().map(c => (
              <option key={c} value={c}>Class {c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Live Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Students', value: totalStudents, color: 'var(--primary-blue)', icon: '👥' },
          { label: 'Present Today', value: summary.present, color: '#10b981', icon: '✅' },
          { label: 'Absent Today', value: summary.absent, color: '#ef4444', icon: '❌' },
          { label: 'Attendance Rate', value: `${attendanceRate}%`, color: '#f59e0b', icon: '📊' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ borderLeft: `4px solid ${s.color}`, padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>{s.label}</p>
                <p style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color, marginTop: '4px' }}>{s.value}</p>
              </div>
              <span style={{ fontSize: '1.5rem' }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Attendance Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontWeight: 700 }}>
            Records for {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'var(--bg-color)', padding: '3px 10px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
            {mergedRecords.length} students
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Section</th>
                <th>Enrollment No.</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading attendance...</td></tr>
              ) : mergedRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📋</div>
                    No students found for this filter.
                  </td>
                </tr>
              ) : mergedRecords.map(record => {
                const student = record.studentId;
                const name = student ? `${student.firstName} ${student.lastName}` : 'Unknown';
                return (
                  <tr key={record._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar">{name.charAt(0)}</div>
                        <span style={{ fontWeight: 600 }}>{name}</span>
                      </div>
                    </td>
                    <td>{student?.class || '—'}</td>
                    <td>{student?.section || '—'}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{student?.enrollmentNo || '—'}</td>
                    <td>
                      <span className={`badge ${record.status === 'Present' ? 'badge-success' : record.status === 'Late' ? 'badge-warning' : record.status === 'Absent' ? 'badge-danger' : 'badge-neutral'}`}>
                        {record.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => markStatus(student?._id, student?.class, student?.section, 'Present')}
                          disabled={marking === student?._id}
                          style={{ padding: '4px 10px', background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                        >✓ Present</button>
                        <button
                          onClick={() => markStatus(student?._id, student?.class, student?.section, 'Absent')}
                          disabled={marking === student?._id}
                          style={{ padding: '4px 10px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                        >✗ Absent</button>
                        {record.status !== 'Not Marked' && (
                          <button
                            onClick={() => handleDelete(student?._id)}
                            style={{ padding: '4px 10px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                          >Clear</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceView;
