import { useState, useEffect, useRef } from 'react';
import { Printer, MessageCircle, Plus, Trash2, Download } from 'lucide-react';

const CLASS_SUBJECTS = {
  '1': ['Hindi','English','Maths','EVS','GK'],
  '2': ['Hindi','English','Maths','EVS','GK'],
  '3': ['Hindi','English','Maths','Science','SST','GK'],
  '4': ['Hindi','English','Maths','Science','SST','GK'],
  '5': ['Hindi','English','Maths','Science','SST','GK','Computer'],
  '6': ['Hindi','English','Maths','Science','SST','Sanskrit','Computer'],
  '7': ['Hindi','English','Maths','Science','SST','Sanskrit','Computer'],
  '8': ['Hindi','English','Maths','Science','SST','Sanskrit','Computer'],
};

const EXAMS = [
  'Half Yearly Examination 2025-26',
  'Annual Examination 2025-26',
  'Unit Test - 1',
  'Unit Test - 2',
  'Pre-Board Examination 2025-26',
];

export default function AdmitCardView() {
  const printRef = useRef(null);
  const [form, setForm] = useState({
    name: 'Aarav Sharma',
    cls: '8',
    section: 'A',
    roll: '12',
    father: 'Mr. R.K. Sharma',
    admNo: 'APJ/2024/128',
    exam: 'Annual Examination 2025-26',
    time: '10:00 AM - 1:00 PM',
    whatsapp: '',
  });
  const [subjects, setSubjects] = useState(CLASS_SUBJECTS['8'].map(s => ({ name: s })));
  const [photo, setPhoto] = useState(null);
  const [sig1, setSig1] = useState(null);
  const [sig2, setSig2] = useState(null);

  useEffect(() => {
    setSubjects((CLASS_SUBJECTS[form.cls] || []).map(s => ({ name: s })));
  }, [form.cls]);

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const addSubject = () => setSubjects(s => [...s, { name: 'New Subject' }]);
  const removeSubject = (i) => setSubjects(s => s.filter((_, idx) => idx !== i));
  const updateSubject = (i, val) => setSubjects(s => s.map((sub, idx) => idx === i ? { name: val } : sub));

  const loadFile = (e, setter) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setter(ev.target.result);
    reader.readAsDataURL(file);
  };

  const getSchedule = () => {
    const start = new Date();
    return subjects.map((sub, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i * 2);
      while (d.getDay() === 0) d.setDate(d.getDate() + 1);
      return {
        no: i + 1,
        date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        day: d.toLocaleDateString('en-US', { weekday: 'long' }),
        subject: sub.name,
        time: form.time,
        room: `R-${(i % 3) + 1}`,
      };
    });
  };

  const handlePrint = () => {
    const printContents = printRef.current.innerHTML;
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head>
        <title>${form.name}_AdmitCard</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Cinzel:wght@700;900&family=Dancing+Script:wght@600&display=swap" rel="stylesheet">
        <style>
          *{box-sizing:border-box;margin:0;padding:0}
          body{background:white;font-family:'Inter',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
          @page{size:A4;margin:0}
          table{width:100%;border-collapse:collapse}
          th,td{padding:4px 6px;font-size:11px}
          th{background:#1e3a8a!important;color:white!important}
          td{border:1px solid #1e3a8a}
        </style>
      </head><body>${printContents}</body></html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  const handleWhatsApp = () => {
    const num = form.whatsapp.replace(/\D/g, '');
    if (!num) return alert('Enter WhatsApp number');
    const msg = `*APJ ABDUL KALAM EDUCATION HOME, Khalispur*\n\nAdmit Card - ${form.exam}\n\nStudent: ${form.name}\nClass: ${form.cls}-${form.section}\nRoll No.: ${form.roll}\n\nYour admit card is ready. Please download from school portal.`;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const schedule = getSchedule();

  return (
    <div className="animate-fade-in" style={{ display: 'flex', gap: '1.5rem', minHeight: '90vh' }}>
      {/* Control Panel */}
      <div style={{ width: '300px', flexShrink: 0, background: '#1e293b', borderRadius: '16px', padding: '20px', border: '1px solid rgba(197,160,89,0.2)', overflowY: 'auto', maxHeight: '90vh' }}>
        <h3 style={{ color: '#c5a059', fontWeight: 800, textAlign: 'center', marginBottom: '16px', textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '2px' }}>Admit Card Control</h3>

        <SectionLabel>1. Student Details</SectionLabel>
        <DarkInput value={form.name} onChange={v => update('name', v)} placeholder="Student Name" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', margin: '6px 0' }}>
          <DarkSelect value={form.cls} onChange={v => update('cls', v)} options={['1','2','3','4','5','6','7','8']} />
          <DarkSelect value={form.section} onChange={v => update('section', v)} options={['A','B','C']} />
          <DarkInput value={form.roll} onChange={v => update('roll', v)} placeholder="Roll" />
        </div>
        <DarkInput value={form.father} onChange={v => update('father', v)} placeholder="Father's Name" />
        <DarkInput value={form.admNo} onChange={v => update('admNo', v)} placeholder="Admission No." />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginTop: '8px' }}>
          <FileBtn label="Photo" onFile={e => loadFile(e, setPhoto)} />
          <FileBtn label="Principal Sign" onFile={e => loadFile(e, setSig1)} />
          <FileBtn label="Incharge Sign" onFile={e => loadFile(e, setSig2)} />
        </div>

        <SectionLabel>2. Exam Settings</SectionLabel>
        <DarkSelect value={form.exam} onChange={v => update('exam', v)} options={EXAMS} />
        <DarkInput value={form.time} onChange={v => update('time', v)} placeholder="Exam Time" style={{ marginTop: '6px' }} />

        <SectionLabel>3. Subjects — Class {form.cls}</SectionLabel>
        <div style={{ maxHeight: '180px', overflowY: 'auto' }}>
          {subjects.map((sub, i) => (
            <div key={i} style={{ display: 'flex', gap: '6px', alignItems: 'center', background: '#0b1120', padding: '6px 8px', borderRadius: '6px', marginBottom: '5px', borderLeft: '3px solid #c5a059' }}>
              <input
                value={sub.name}
                onChange={e => updateSubject(i, e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'white', flex: 1, fontSize: '0.8rem', outline: 'none' }}
              />
              <button onClick={() => removeSubject(i)} style={{ color: '#ef4444', fontSize: '16px', lineHeight: 1 }}>×</button>
            </div>
          ))}
        </div>
        <button onClick={addSubject} style={{ width: '100%', padding: '7px', background: 'transparent', border: '1px solid #c5a059', color: '#c5a059', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700, marginTop: '6px', cursor: 'pointer' }}>
          + ADD SUBJECT
        </button>

        <SectionLabel>4. Actions</SectionLabel>
        <DarkInput value={form.whatsapp} onChange={v => update('whatsapp', v)} placeholder="WhatsApp No (91xxxxxxxxxx)" />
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
            <span style={{ background: '#1e3a8a', color: '#c5a059', padding: '3px 25px', fontSize: '0.72rem', letterSpacing: '2px', fontWeight: 700, borderRadius: '2px' }}>
              {form.exam.toUpperCase()} — ADMIT CARD
            </span>
          </div>

          {/* Student Info */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', position: 'relative', zIndex: 5 }}>
            <table style={{ flex: 1, fontSize: '0.78rem', borderCollapse: 'collapse' }}>
              <tbody>
                {[
                  ['Student Name', form.name.toUpperCase()],
                  ["Father's Name", form.father],
                  ['Class / Section', `${form.cls} - ${form.section}`],
                  ['Roll No.', form.roll],
                  ['Admission No.', form.admNo],
                ].map(([label, val]) => (
                  <tr key={label}>
                    <td style={{ padding: '3px 0', width: '40%', fontWeight: 600 }}>{label}</td>
                    <td style={{ padding: '3px 0', fontWeight: 700, color: '#1e3a8a' }}>: {val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginLeft: '16px' }}>
              <img
                src={photo || 'https://via.placeholder.com/90x110?text=PHOTO'}
                alt="Student"
                style={{ width: '90px', height: '110px', border: '2px solid #1e3a8a', objectFit: 'cover' }}
              />
            </div>
          </div>

          {/* Schedule Table */}
          <div style={{ flexGrow: 1, position: 'relative', zIndex: 5 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.7rem' }}>
              <thead>
                <tr style={{ background: '#1e3a8a', color: 'white' }}>
                  {['S.No', 'Date', 'Day', 'Subject', 'Time', 'Room'].map(h => (
                    <th key={h} style={{ padding: '6px 8px', textAlign: 'center', border: '1px solid #1e3a8a' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {schedule.map(row => (
                  <tr key={row.no} style={{ borderBottom: '1px solid #cbd5e1' }}>
                    <td style={{ padding: '5px 8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>{row.no}</td>
                    <td style={{ padding: '5px 8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>{row.date}</td>
                    <td style={{ padding: '5px 8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>{row.day}</td>
                    <td style={{ padding: '5px 8px', fontWeight: 700, border: '1px solid #e2e8f0' }}>{row.subject}</td>
                    <td style={{ padding: '5px 8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>{row.time}</td>
                    <td style={{ padding: '5px 8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>{row.room}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Instructions */}
            <div style={{ marginTop: '12px', padding: '10px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '4px', fontSize: '0.62rem', lineHeight: '1.6' }}>
              <strong style={{ color: '#92400e' }}>INSTRUCTIONS: </strong>
              Carry this admit card to the examination hall on all exam days. No entry without valid admit card. Reach 30 minutes before. Mobile phones prohibited. All fees must be cleared. Maintain discipline.
            </div>
          </div>

          {/* Footer */}
          <div style={{ marginTop: 'auto', paddingBottom: '10px', position: 'relative', zIndex: 5 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', textAlign: 'center', alignItems: 'end' }}>
              <div>
                <div style={{ height: '28px' }} />
                <div style={{ borderTop: '2px solid #1e3a8a', fontSize: '0.5rem', fontWeight: 800, paddingTop: '4px', textTransform: 'uppercase' }}>Student Signature</div>
              </div>
              <div>
                <div style={{ height: '28px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                  {sig2 && <img src={sig2} alt="sig" style={{ maxHeight: '26px' }} />}
                </div>
                <div style={{ borderTop: '2px solid #1e3a8a', fontSize: '0.5rem', fontWeight: 800, paddingTop: '4px', textTransform: 'uppercase' }}>Examination In-Charge</div>
              </div>
              <div>
                <div style={{ height: '28px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                  {sig1 && <img src={sig1} alt="sig" style={{ maxHeight: '26px' }} />}
                </div>
                <div style={{ borderTop: '2px solid #1e3a8a', fontSize: '0.5rem', fontWeight: 800, paddingTop: '4px', textTransform: 'uppercase' }}>Principal</div>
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

function DarkInput({ value, onChange, placeholder, style }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{ width: '100%', background: '#0b1120', border: '1px solid #334155', color: 'white', padding: '7px 10px', borderRadius: '6px', fontSize: '0.8rem', outline: 'none', marginBottom: '6px', ...style }}
    />
  );
}

function DarkSelect({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{ width: '100%', background: '#0b1120', border: '1px solid #334155', color: 'white', padding: '7px 8px', borderRadius: '6px', fontSize: '0.8rem', outline: 'none' }}
    >
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function FileBtn({ label, onFile }) {
  const ref = useRef(null);
  return (
    <div>
      <p style={{ fontSize: '0.6rem', color: '#94a3b8', marginBottom: '3px' }}>{label}</p>
      <input type="file" accept="image/*" onChange={onFile} ref={ref} style={{ display: 'none' }} />
      <button onClick={() => ref.current.click()} style={{ width: '100%', padding: '6px', background: '#0b1120', border: '1px dashed #475569', color: '#94a3b8', borderRadius: '5px', fontSize: '0.65rem', cursor: 'pointer' }}>
        Upload
      </button>
    </div>
  );
}
