import { useState, useRef, useEffect } from 'react';
import { Printer, Plus, Trash2, RefreshCw, Upload } from 'lucide-react';

const DEFAULT_ROOMS = [
  {
    id: 1,
    name: 'Room-1',
    capacity: 20,
    perBench: 4,
    students: '12,Aarav Sharma,8-A\n13,Priya Singh,8-A\n21,Umar Khan,8-B\n22,Sneha Patel,8-B',
  },
  { id: 2, name: 'Room-2', capacity: 20, perBench: 4, students: '' },
];

const DEFAULT_EXAMS = [
  { id: 1, name: 'Mathematics', date: new Date().toISOString().split('T')[0], time: '10:00 AM - 1:00 PM' },
];

export default function SeatingPlanView() {
  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [exams, setExams] = useState(DEFAULT_EXAMS);
  const [pattern, setPattern] = useState('Snake');
  const [classOrder, setClassOrder] = useState('');
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => { generate(); }, [rooms, exams, pattern, classOrder]);

  const generate = () => {
    let html = '';
    let totalPages = 0;
    let totalStudents = 0;

    exams.forEach(exam => {
      const examDate = exam.date ? new Date(exam.date) : null;
      const dayName = examDate ? examDate.toLocaleDateString('en-US', { weekday: 'long' }) : '';
      const dateStr = examDate ? examDate.toLocaleDateString('en-GB') : '';
      const order = classOrder.split(',').map(s => s.trim()).filter(Boolean);

      rooms.forEach(room => {
        totalPages++;
        const lines = room.students.split('\n').filter(l => l.trim());
        const students = lines.map(l => {
          const p = l.split(',');
          return { roll: (p[0] || '').trim(), name: (p[1] || '').trim(), cls: (p[2] || '').trim() };
        }).filter(s => s.roll);

        let finalStudents = students;
        if (order.length > 0 && students.length > 0) {
          const byClass = {};
          order.forEach(c => byClass[c] = []);
          students.forEach(s => { if (!byClass[s.cls]) byClass[s.cls] = []; byClass[s.cls].push(s); });
          const ptr = {};
          order.forEach(c => ptr[c] = 0);
          finalStudents = [];
          const max = Math.max(...order.map(c => byClass[c]?.length || 0));
          for (let i = 0; i < max; i++) {
            const seq = pattern === 'Snake' && i % 2 === 1 ? [...order].reverse() : order;
            seq.forEach(cls => {
              if (byClass[cls] && byClass[cls][ptr[cls]]) finalStudents.push(byClass[cls][ptr[cls]++]);
            });
          }
        }

        totalStudents += students.length;
        const cap = Number(room.capacity);
        let rows = '';
        for (let i = 0; i < cap; i++) {
          const s = finalStudents[i];
          const seat = i + 1;
          const bench = Math.ceil(seat / (Number(room.perBench) || 4));
          rows += `<tr>
            <td style="text-align:center;padding:4px 6px;border:1px solid #94a3b8;font-size:11px">${seat}</td>
            <td style="text-align:center;padding:4px 6px;border:1px solid #94a3b8;font-size:11px">${bench}</td>
            <td style="text-align:center;padding:4px 6px;border:1px solid #94a3b8;font-size:11px">${s ? s.roll : ''}</td>
            <td style="padding:4px 6px;border:1px solid #94a3b8;font-size:11px;font-weight:600">${s ? s.name : ''}</td>
            <td style="text-align:center;padding:4px 6px;border:1px solid #94a3b8;font-size:11px">${s ? s.cls : ''}</td>
            <td style="padding:4px 6px;border:1px solid #94a3b8;font-size:11px"></td>
          </tr>`;
        }

        html += `
          <div class="seating-page">
            <div class="border-frame"><div class="inner-frame"></div></div>
            <div class="page-content">
              <div class="page-header">
                <div class="school-title">A.P.J ABDUL KALAM EDUCATION HOME</div>
                <div class="school-sub">Khalispur, Azamgarh, Uttar Pradesh</div>
                <span class="report-label">SEATING PLAN</span>
              </div>
              <div class="page-meta">
                <span><strong>Exam:</strong> ${exam.name}</span>
                <span><strong>Date:</strong> ${dateStr} ${dayName ? `(${dayName})` : ''}</span>
                <span><strong>Time:</strong> ${exam.time}</span>
              </div>
              <div class="page-meta">
                <span><strong>Room:</strong> <span style="color:#1e3a8a;font-weight:900">${room.name}</span></span>
                <span><strong>Capacity:</strong> ${room.capacity}</span>
                <span><strong>Filled:</strong> ${finalStudents.length}/${room.capacity}</span>
              </div>
              <table style="width:100%;border-collapse:collapse">
                <thead>
                  <tr style="background:#1e3a8a;color:white">
                    <th style="padding:6px;border:1px solid #1e3a8a;font-size:11px;text-align:center">Seat</th>
                    <th style="padding:6px;border:1px solid #1e3a8a;font-size:11px;text-align:center">Bench</th>
                    <th style="padding:6px;border:1px solid #1e3a8a;font-size:11px;text-align:center">Roll</th>
                    <th style="padding:6px;border:1px solid #1e3a8a;font-size:11px">Name</th>
                    <th style="padding:6px;border:1px solid #1e3a8a;font-size:11px;text-align:center">Class</th>
                    <th style="padding:6px;border:1px solid #1e3a8a;font-size:11px">Sign</th>
                  </tr>
                </thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>`;
      });
    });

    setPreview(html || '<div style="padding:40px;text-align:center;color:#64748b;font-size:14px">Add students and exams to see preview</div>');
    setStatus(`${totalPages} page(s) | ${totalStudents} students`);
  };

  const handlePrint = () => {
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head>
        <title>APJ Seating Plan</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Cinzel:wght@700;900&display=swap" rel="stylesheet">
        <style>
          *{box-sizing:border-box;margin:0;padding:0}
          body{background:white;font-family:'Inter',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
          @page{size:A4;margin:0}
          .seating-page{background:white;width:210mm;height:297mm;padding:18mm 14mm;position:relative;page-break-after:always;page-break-inside:avoid}
          .seating-page:last-child{page-break-after:auto}
          .border-frame{position:absolute;top:8mm;left:8mm;right:8mm;bottom:8mm;border:3px solid #1e3a8a;pointer-events:none}
          .inner-frame{position:absolute;top:4px;left:4px;right:4px;bottom:4px;border:1px solid #c5a059}
          .page-content{position:relative;z-index:5}
          .page-header{text-align:center;margin-bottom:10px}
          .school-title{font-family:'Cinzel',serif;color:#1e3a8a;font-weight:900;font-size:1.2rem}
          .school-sub{font-size:0.6rem;color:#1e3a8a;font-weight:600;text-transform:uppercase;margin:3px 0}
          .report-label{background:#1e3a8a;color:#c5a059;padding:2px 18px;font-size:0.65rem;letter-spacing:1px;font-weight:700;display:inline-block}
          .page-meta{display:flex;justify-content:space-between;font-size:0.72rem;margin:6px 0 3px}
          table{width:100%;border-collapse:collapse}
          th,td{border:1px solid #94a3b8;padding:4px 6px;font-size:11px}
          th{background:#1e3a8a!important;color:white!important}
        </style>
      </head><body>${preview}</body></html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  const addExam = () => setExams(e => [...e, { id: Date.now(), name: 'New Exam', date: new Date().toISOString().split('T')[0], time: '10:00 AM' }]);
  const removeExam = (id) => setExams(e => e.filter(ex => ex.id !== id));
  const updateExam = (id, key, val) => setExams(e => e.map(ex => ex.id === id ? { ...ex, [key]: val } : ex));

  const addRoom = () => setRooms(r => [...r, { id: Date.now(), name: `Room-${r.length + 1}`, capacity: 20, perBench: 4, students: '' }]);
  const removeRoom = (id) => setRooms(r => r.filter(rm => rm.id !== id));
  const updateRoom = (id, key, val) => setRooms(r => r.map(rm => rm.id === id ? { ...rm, [key]: val } : rm));

  return (
    <div className="animate-fade-in" style={{ display: 'flex', gap: '1.5rem', minHeight: '90vh' }}>
      {/* Control Panel */}
      <div style={{ width: '300px', flexShrink: 0, background: '#1e293b', borderRadius: '16px', padding: '20px', border: '1px solid rgba(197,160,89,0.2)', overflowY: 'auto', maxHeight: '90vh' }}>
        <h3 style={{ color: '#c5a059', fontWeight: 800, textAlign: 'center', marginBottom: '4px', textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '2px' }}>Live Seating Plan</h3>
        <p style={{ textAlign: 'center', fontSize: '0.62rem', color: '#94a3b8', marginBottom: '14px' }}>
          <span style={{ display: 'inline-block', width: '7px', height: '7px', background: '#22c55e', borderRadius: '50%', marginRight: '4px', animation: 'pulse 1.5s infinite' }} />
          Auto-updates
        </p>

        <SectionLabel>Exam Schedule</SectionLabel>
        {exams.map(ex => (
          <div key={ex.id} style={{ background: '#0b1120', borderRadius: '8px', padding: '8px', marginBottom: '8px', borderLeft: '3px solid #c5a059' }}>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '5px' }}>
              <input
                value={ex.name}
                onChange={e => updateExam(ex.id, 'name', e.target.value)}
                style={{ flex: 1, background: 'transparent', border: 'none', color: '#c5a059', fontWeight: 700, fontSize: '0.8rem', outline: 'none' }}
              />
              <button onClick={() => removeExam(ex.id)} style={{ color: '#ef4444', fontSize: '16px' }}>×</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
              <input type="date" value={ex.date} onChange={e => updateExam(ex.id, 'date', e.target.value)} style={{ background: '#1e293b', border: '1px solid #334155', color: 'white', padding: '4px 6px', borderRadius: '5px', fontSize: '0.72rem', outline: 'none' }} />
              <input value={ex.time} onChange={e => updateExam(ex.id, 'time', e.target.value)} style={{ background: '#1e293b', border: '1px solid #334155', color: 'white', padding: '4px 6px', borderRadius: '5px', fontSize: '0.72rem', outline: 'none' }} />
            </div>
          </div>
        ))}
        <button onClick={addExam} style={{ width: '100%', padding: '6px', background: 'transparent', border: '1px solid #38bdf8', color: '#38bdf8', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', marginBottom: '4px' }}>+ Add Exam</button>

        <SectionLabel>Rooms</SectionLabel>
        {rooms.map(rm => {
          const count = rm.students.split('\n').filter(l => l.trim()).length;
          return (
            <div key={rm.id} style={{ background: '#0b1120', borderRadius: '8px', padding: '8px', marginBottom: '8px', borderLeft: '3px solid #c5a059' }}>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '5px' }}>
                <input value={rm.name} onChange={e => updateRoom(rm.id, 'name', e.target.value)} style={{ flex: 1, background: 'transparent', border: 'none', color: '#c5a059', fontWeight: 700, fontSize: '0.8rem', outline: 'none' }} />
                <span style={{ fontSize: '0.6rem', background: '#334155', color: '#cbd5e1', padding: '1px 6px', borderRadius: '3px' }}>{count}/{rm.capacity}</span>
                <button onClick={() => removeRoom(rm.id)} style={{ color: '#ef4444', fontSize: '16px' }}>×</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', marginBottom: '5px' }}>
                <div>
                  <p style={{ fontSize: '0.58rem', color: '#94a3b8', marginBottom: '2px' }}>Capacity</p>
                  <input type="number" value={rm.capacity} onChange={e => updateRoom(rm.id, 'capacity', e.target.value)} style={{ width: '100%', background: '#1e293b', border: '1px solid #334155', color: 'white', padding: '4px 6px', borderRadius: '5px', fontSize: '0.75rem', outline: 'none' }} />
                </div>
                <div>
                  <p style={{ fontSize: '0.58rem', color: '#94a3b8', marginBottom: '2px' }}>Per Bench</p>
                  <input type="number" value={rm.perBench} onChange={e => updateRoom(rm.id, 'perBench', e.target.value)} style={{ width: '100%', background: '#1e293b', border: '1px solid #334155', color: 'white', padding: '4px 6px', borderRadius: '5px', fontSize: '0.75rem', outline: 'none' }} />
                </div>
              </div>
              <p style={{ fontSize: '0.6rem', color: '#94a3b8', marginBottom: '3px' }}>Students (Roll,Name,Class — one per line)</p>
              <textarea
                value={rm.students}
                onChange={e => updateRoom(rm.id, 'students', e.target.value)}
                rows={4}
                placeholder="12,Aarav Sharma,8-A&#10;13,Priya Singh,8-A"
                style={{ width: '100%', background: '#000', border: '1px solid #334155', color: '#e2e8f0', fontFamily: 'monospace', fontSize: '0.68rem', padding: '6px', borderRadius: '4px', resize: 'vertical', outline: 'none' }}
              />
            </div>
          );
        })}
        <button onClick={addRoom} style={{ width: '100%', padding: '6px', background: 'transparent', border: '1px solid #f59e0b', color: '#f59e0b', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>+ Add Room</button>

        <SectionLabel>Options</SectionLabel>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '8px' }}>
          <div>
            <p style={{ fontSize: '0.6rem', color: '#94a3b8', marginBottom: '2px' }}>Class Order (A,B,C)</p>
            <input value={classOrder} onChange={e => setClassOrder(e.target.value)} placeholder="8-A,8-B" style={{ width: '100%', background: '#0b1120', border: '1px solid #334155', color: 'white', padding: '6px', borderRadius: '5px', fontSize: '0.75rem', outline: 'none' }} />
          </div>
          <div>
            <p style={{ fontSize: '0.6rem', color: '#94a3b8', marginBottom: '2px' }}>Fill Pattern</p>
            <select value={pattern} onChange={e => setPattern(e.target.value)} style={{ width: '100%', background: '#0b1120', border: '1px solid #334155', color: 'white', padding: '6px', borderRadius: '5px', fontSize: '0.75rem', outline: 'none' }}>
              <option>Snake</option>
              <option>Straight</option>
            </select>
          </div>
        </div>

        <button onClick={generate} style={{ width: '100%', padding: '10px', background: '#059669', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
          <RefreshCw size={15} /> REFRESH PREVIEW
        </button>
        <button onClick={handlePrint} style={{ width: '100%', padding: '10px', background: '#475569', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <Printer size={15} /> PRINT ALL PAGES
        </button>
        {status && <p style={{ textAlign: 'center', color: '#22c55e', fontSize: '0.7rem', marginTop: '8px' }}>{status}</p>}
      </div>

      {/* Preview */}
      <div style={{ flex: 1, background: '#cbd5e1', borderRadius: '12px', padding: '20px', overflowY: 'auto' }}>
        <style>{`
          .seating-page { background: white; width: 210mm; min-height: 297mm; padding: 18mm 14mm; position: relative; box-shadow: 0 12px 35px rgba(0,0,0,0.22); margin: 0 auto 20px; box-sizing: border-box; }
          .border-frame { position: absolute; top: 8mm; left: 8mm; right: 8mm; bottom: 8mm; border: 3px solid #1e3a8a; pointer-events: none; }
          .inner-frame { position: absolute; top: 4px; left: 4px; right: 4px; bottom: 4px; border: 1px solid #c5a059; }
          .page-content { position: relative; z-index: 5; }
          .page-header { text-align: center; margin-bottom: 10px; }
          .school-title { font-family: 'Cinzel', serif; color: #1e3a8a; font-weight: 900; font-size: 1.2rem; }
          .school-sub { font-size: 0.6rem; color: #1e3a8a; font-weight: 600; text-transform: uppercase; margin: 3px 0; }
          .report-label { background: #1e3a8a; color: #c5a059; padding: 2px 18px; font-size: 0.65rem; letter-spacing: 1px; font-weight: 700; display: inline-block; }
          .page-meta { display: flex; justify-content: space-between; font-size: 0.72rem; margin: 6px 0 3px; }
          @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        `}</style>
        <div dangerouslySetInnerHTML={{ __html: preview }} />
      </div>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{ color: '#c5a059', fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', margin: '14px 0 8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
      {children}
      <div style={{ flex: 1, height: '1px', background: 'rgba(197,160,89,0.3)' }} />
    </div>
  );
}
