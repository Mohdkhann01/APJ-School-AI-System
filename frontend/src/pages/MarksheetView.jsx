import { useState, useRef, useEffect } from 'react';
import { Printer, MessageCircle, Plus, Trash2 } from 'lucide-react';

const GRADE_THRESHOLDS = [
  { min: 90, grade: 'A+', color: '#10b981' },
  { min: 75, grade: 'A', color: '#22c55e' },
  { min: 60, grade: 'B', color: '#3b82f6' },
  { min: 45, grade: 'C', color: '#f59e0b' },
  { min: 33, grade: 'D', color: '#f97316' },
  { min: 0, grade: 'F', color: '#ef4444' },
];

function getGrade(pct) {
  for (const t of GRADE_THRESHOLDS) {
    if (pct >= t.min) return t;
  }
  return GRADE_THRESHOLDS[GRADE_THRESHOLDS.length - 1];
}

const DEFAULT_SUBJECTS = [
  { name: 'Mathematics', theory: 18, maxTheory: 20, hasPrac: false, prac: 0, skill: 0 },
  { name: 'Science', theory: 17, maxTheory: 20, hasPrac: true, prac: 16, skill: 8 },
  { name: 'English', theory: 19, maxTheory: 20, hasPrac: false, prac: 0, skill: 0 },
  { name: 'Hindi', theory: 16, maxTheory: 20, hasPrac: false, prac: 0, skill: 0 },
  { name: 'Social Science', theory: 15, maxTheory: 20, hasPrac: false, prac: 0, skill: 0 },
];

export default function MarksheetView() {
  const printRef = useRef(null);
  const [form, setForm] = useState({
    name: 'Mohd Umar Khan',
    cls: 'Class 10-A',
    enroll: 'APJ-UT-2026-01',
    whatsapp: '',
  });
  const [photo, setPhoto] = useState(null);
  const [subjects, setSubjects] = useState(DEFAULT_SUBJECTS);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const loadPhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = ev => setPhoto(ev.target.result);
    r.readAsDataURL(file);
  };

  const addSubject = () => setSubjects(s => [...s, { name: 'New Subject', theory: 0, maxTheory: 20, hasPrac: false, prac: 0, skill: 0 }]);
  const removeSubject = (i) => setSubjects(s => s.filter((_, idx) => idx !== i));
  const updateSubject = (i, key, val) => setSubjects(s => s.map((sub, idx) => idx === i ? { ...sub, [key]: val } : sub));

  const getCalcs = () => {
    let totalObt = 0, totalMax = 0;
    const rows = subjects.map(sub => {
      const max = sub.hasPrac ? 50 : 20;
      const obt = Number(sub.theory) + (sub.hasPrac ? Number(sub.prac) + Number(sub.skill) : 0);
      const pct = max > 0 ? (obt / max) * 100 : 0;
      totalObt += obt;
      totalMax += max;
      return { ...sub, obt, max, pct };
    });
    const overallPct = totalMax > 0 ? (totalObt / totalMax) * 100 : 0;
    return { rows, totalObt, totalMax, overallPct };
  };

  const { rows, totalObt, totalMax, overallPct } = getCalcs();
  const overallGrade = getGrade(overallPct);

  const handlePrint = () => {
    const contents = printRef.current.innerHTML;
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head>
        <title>${form.name}_Marksheet</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Cinzel:wght@700;900&family=Dancing+Script:wght@600&display=swap" rel="stylesheet">
        <style>
          *{box-sizing:border-box;margin:0;padding:0}
          body{background:white;font-family:'Inter',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
          @page{size:A4;margin:0}
          table{width:100%;border-collapse:collapse}
          th,td{padding:5px 8px;font-size:11px;border:1px solid #1e3a8a}
          th{background:#1e3a8a!important;color:white!important}
        </style>
      </head><body>${contents}</body></html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  const handleWhatsApp = () => {
    const num = form.whatsapp.replace(/\D/g, '');
    if (!num) return alert('Enter WhatsApp number');
    const msg = `*APJ ABDUL KALAM EDUCATION HOME*\n\nMarksheet Result for ${form.name} (${form.cls})\n\nTotal: ${totalObt}/${totalMax} | ${overallPct.toFixed(1)}% | Grade: ${overallGrade.grade}\n\nFor details, contact school office.`;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', gap: '1.5rem', minHeight: '90vh' }}>
      {/* Control Panel */}
      <div style={{ width: '300px', flexShrink: 0, background: '#1e293b', borderRadius: '16px', padding: '20px', border: '1px solid rgba(197,160,89,0.2)', overflowY: 'auto', maxHeight: '90vh' }}>
        <h3 style={{ color: '#c5a059', fontWeight: 800, textAlign: 'center', marginBottom: '16px', textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '2px' }}>Marksheet Control</h3>

        <SectionLabel>1. Student Details</SectionLabel>
        <DarkInput value={form.name} onChange={v => update('name', v)} placeholder="Student Name" />
        <DarkInput value={form.cls} onChange={v => update('cls', v)} placeholder="Class & Section" />
        <DarkInput value={form.enroll} onChange={v => update('enroll', v)} placeholder="Enrollment No." />

        <div style={{ marginTop: '8px' }}>
          <p style={{ fontSize: '0.6rem', color: '#94a3b8', marginBottom: '3px' }}>Student Photo</p>
          <input type="file" accept="image/*" onChange={loadPhoto} style={{ width: '100%', background: '#0b1120', border: '1px dashed #475569', color: '#94a3b8', padding: '5px', borderRadius: '6px', fontSize: '0.72rem' }} />
        </div>

        <SectionLabel>2. Subject Marks</SectionLabel>
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
          {subjects.map((sub, i) => (
            <div key={i} style={{ background: '#0b1120', borderRadius: '8px', padding: '10px', marginBottom: '8px', borderLeft: '3px solid #c5a059' }}>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                <input
                  value={sub.name}
                  onChange={e => updateSubject(i, 'name', e.target.value)}
                  style={{ flex: 1, background: 'transparent', border: 'none', color: '#c5a059', fontWeight: 700, fontSize: '0.8rem', outline: 'none' }}
                />
                <button onClick={() => removeSubject(i)} style={{ color: '#ef4444', fontSize: '16px' }}>×</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <div>
                  <p style={{ fontSize: '0.58rem', color: '#94a3b8', marginBottom: '2px' }}>Theory /20</p>
                  <input type="number" max={20} min={0} value={sub.theory} onChange={e => updateSubject(i, 'theory', Math.min(20, Number(e.target.value)))} style={{ width: '100%', background: '#1e293b', border: '1px solid #334155', color: 'white', padding: '5px', borderRadius: '5px', fontSize: '0.8rem', outline: 'none' }} />
                </div>
                <div>
                  <p style={{ fontSize: '0.58rem', color: '#94a3b8', marginBottom: '2px' }}>Practical</p>
                  <button
                    onClick={() => updateSubject(i, 'hasPrac', !sub.hasPrac)}
                    style={{ width: '100%', padding: '5px', background: sub.hasPrac ? '#1e3a8a' : '#334155', color: 'white', border: 'none', borderRadius: '5px', fontSize: '0.7rem', cursor: 'pointer' }}
                  >
                    {sub.hasPrac ? '✓ Has Prac' : '+ Add Prac'}
                  </button>
                </div>
              </div>
              {sub.hasPrac && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: '6px' }}>
                  <div>
                    <p style={{ fontSize: '0.58rem', color: '#94a3b8', marginBottom: '2px' }}>Prac /20</p>
                    <input type="number" max={20} min={0} value={sub.prac} onChange={e => updateSubject(i, 'prac', Math.min(20, Number(e.target.value)))} style={{ width: '100%', background: '#1e293b', border: '1px solid #334155', color: 'white', padding: '5px', borderRadius: '5px', fontSize: '0.8rem', outline: 'none' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.58rem', color: '#94a3b8', marginBottom: '2px' }}>Skill /10</p>
                    <input type="number" max={10} min={0} value={sub.skill} onChange={e => updateSubject(i, 'skill', Math.min(10, Number(e.target.value)))} style={{ width: '100%', background: '#1e293b', border: '1px solid #334155', color: 'white', padding: '5px', borderRadius: '5px', fontSize: '0.8rem', outline: 'none' }} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        <button onClick={addSubject} style={{ width: '100%', padding: '7px', background: 'transparent', border: '1px solid #38bdf8', color: '#38bdf8', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700, marginTop: '4px', cursor: 'pointer' }}>
          + ADD SUBJECT
        </button>

        <SectionLabel>3. Actions</SectionLabel>
        <DarkInput value={form.whatsapp} onChange={v => update('whatsapp', v)} placeholder="WhatsApp No." />
        <button onClick={handlePrint} style={{ width: '100%', padding: '10px', background: '#1e3a8a', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.8rem', marginTop: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <Printer size={16} /> DOWNLOAD / PRINT
        </button>
        <button onClick={handleWhatsApp} style={{ width: '100%', padding: '10px', background: '#25d366', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.8rem', marginTop: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <MessageCircle size={16} /> SEND WHATSAPP
        </button>
      </div>

      {/* Preview */}
      <div style={{ flex: 1, background: '#cbd5e1', borderRadius: '12px', padding: '20px', overflowY: 'auto', display: 'flex', justifyContent: 'center' }}>
        <div ref={printRef} style={{ background: 'white', color: '#0f172a', padding: '30px 40px', width: '210mm', minHeight: '297mm', position: 'relative', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', fontFamily: "'Inter', sans-serif" }}>
          {/* Border frame */}
          <div style={{ position: 'absolute', top: '10px', left: '10px', right: '10px', bottom: '10px', border: '3px solid #1e3a8a', pointerEvents: 'none', zIndex: 10 }}>
            <div style={{ position: 'absolute', top: '4px', left: '4px', right: '4px', bottom: '4px', border: '1px solid #c5a059' }} />
          </div>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '16px', position: 'relative', zIndex: 5 }}>
            <h1 style={{ fontFamily: "'Cinzel', serif", color: '#1e3a8a', fontWeight: 900, fontSize: '1.4rem', marginBottom: '2px' }}>A.P.J ABDUL KALAM EDUCATION HOME</h1>
            <p style={{ fontSize: '0.62rem', color: '#1e3a8a', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Khalispur, Azamgarh, Uttar Pradesh | Estd: 2015</p>
            <span style={{ background: '#1e3a8a', color: '#c5a059', padding: '3px 25px', fontSize: '0.72rem', letterSpacing: '2px', fontWeight: 700, borderRadius: '2px' }}>ACADEMIC RESULT / MARKSHEET</span>
          </div>

          {/* Student Info */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', position: 'relative', zIndex: 5 }}>
            <table style={{ flex: 1, fontSize: '0.78rem', borderCollapse: 'collapse' }}>
              <tbody>
                {[
                  ['Student Name', form.name.toUpperCase()],
                  ['Class / Section', form.cls],
                  ['Enrollment No.', form.enroll],
                  ['Academic Session', '2025-2026'],
                ].map(([label, val]) => (
                  <tr key={label}>
                    <td style={{ padding: '3px 0', width: '40%', fontWeight: 600 }}>{label}</td>
                    <td style={{ padding: '3px 0', fontWeight: 700, color: '#1e3a8a' }}>: {val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginLeft: '16px' }}>
              <img src={photo || 'https://via.placeholder.com/90x110?text=PHOTO'} alt="Student" style={{ width: '90px', height: '110px', border: '2px solid #1e3a8a', objectFit: 'cover' }} />
            </div>
          </div>

          {/* Marks Table */}
          <div style={{ position: 'relative', zIndex: 5, flexGrow: 1 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem' }}>
              <thead>
                <tr style={{ background: '#1e3a8a', color: 'white' }}>
                  {['Subject', 'Theory', 'Practical', 'Skill', 'Obtained', 'Maximum', 'Grade'].map(h => (
                    <th key={h} style={{ padding: '7px 8px', textAlign: 'center', border: '1px solid #1e3a8a' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const g = getGrade(row.pct);
                  return (
                    <tr key={i} style={{ borderBottom: '1px solid #e2e8f0', background: i % 2 === 0 ? '#f8fafc' : 'white' }}>
                      <td style={{ padding: '6px 8px', fontWeight: 700, border: '1px solid #e2e8f0' }}>{row.name}</td>
                      <td style={{ padding: '6px 8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>{row.theory}</td>
                      <td style={{ padding: '6px 8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>{row.hasPrac ? row.prac : '-'}</td>
                      <td style={{ padding: '6px 8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>{row.hasPrac ? row.skill : '-'}</td>
                      <td style={{ padding: '6px 8px', textAlign: 'center', fontWeight: 700, border: '1px solid #e2e8f0' }}>{row.obt}</td>
                      <td style={{ padding: '6px 8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>{row.max}</td>
                      <td style={{ padding: '6px 8px', textAlign: 'center', fontWeight: 800, color: g.color, border: '1px solid #e2e8f0' }}>{g.grade}</td>
                    </tr>
                  );
                })}
                <tr style={{ background: '#f1f5f9', fontWeight: 700 }}>
                  <td colSpan={3} style={{ padding: '7px 8px', textAlign: 'right', fontWeight: 800, border: '1px solid #1e3a8a' }}>AGGREGATE TOTAL</td>
                  <td style={{ padding: '7px 8px', textAlign: 'center', color: '#1e3a8a', border: '1px solid #1e3a8a' }}>{overallPct.toFixed(1)}%</td>
                  <td style={{ padding: '7px 8px', textAlign: 'center', border: '1px solid #1e3a8a' }}>{totalObt}</td>
                  <td style={{ padding: '7px 8px', textAlign: 'center', border: '1px solid #1e3a8a' }}>{totalMax}</td>
                  <td style={{ padding: '7px 8px', textAlign: 'center', fontWeight: 800, background: '#c5a059', color: 'white', border: '1px solid #1e3a8a' }}>{overallGrade.grade}</td>
                </tr>
              </tbody>
            </table>

            {/* Performance Bar Chart */}
            <div style={{ marginTop: '14px', padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
              <p style={{ fontSize: '0.65rem', fontWeight: 700, color: '#1e3a8a', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>Performance Analysis</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {rows.map((row, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.62rem' }}>
                    <span style={{ width: '90px', flexShrink: 0, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.name}</span>
                    <div style={{ flex: 1, background: '#e2e8f0', borderRadius: '3px', height: '10px', overflow: 'hidden' }}>
                      <div style={{ width: `${row.pct}%`, height: '100%', background: getGrade(row.pct).color, borderRadius: '3px', transition: 'width 0.5s' }} />
                    </div>
                    <span style={{ width: '35px', textAlign: 'right', fontWeight: 700, color: getGrade(row.pct).color }}>{row.pct.toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ marginTop: 'auto', paddingBottom: '10px', position: 'relative', zIndex: 5 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', textAlign: 'center', alignItems: 'end' }}>
              <div>
                <div style={{ fontFamily: "'Dancing Script', cursive", fontSize: '1.3rem', color: '#1e3a8a', height: '28px' }}>Mohammad Khan</div>
                <div style={{ borderTop: '2px solid #1e3a8a', fontSize: '0.5rem', fontWeight: 800, paddingTop: '4px' }}>EXAMINATION IN-CHARGE</div>
              </div>
              <div>
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=VERIFY-${form.enroll}`} alt="QR" style={{ width: '60px', height: '60px', border: '1px solid #e2e8f0', borderRadius: '4px' }} />
                <div style={{ fontSize: '0.45rem', fontWeight: 800, marginTop: '4px', color: '#1e3a8a' }}>SCAN TO VERIFY</div>
              </div>
              <div>
                <div style={{ fontFamily: "'Dancing Script', cursive", fontSize: '1.3rem', color: '#1e3a8a', height: '28px' }}>Javed Khan</div>
                <div style={{ borderTop: '2px solid #1e3a8a', fontSize: '0.5rem', fontWeight: 800, paddingTop: '4px' }}>PRINCIPAL</div>
              </div>
            </div>
          </div>
        </div>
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

function DarkInput({ value, onChange, placeholder }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{ width: '100%', background: '#0b1120', border: '1px solid #334155', color: 'white', padding: '7px 10px', borderRadius: '6px', fontSize: '0.8rem', outline: 'none', marginBottom: '6px' }}
    />
  );
}
