import { useState, useEffect } from 'react';
import { MessageCircle, Search, Send } from 'lucide-react';

import { API_BASE_URL as API } from '../apiConfig';
const STORAGE_KEY = 'apj_whatsapp_v3';

const DEFAULT_TEMPLATES = [
  { id: 1, name: 'Absent Alert', text: 'नमस्ते {father} जी, आज {name} (Class {class}) स्कूल नहीं आया। कृपया कारण बताएं। - APJ School', cat: 'Attendance' },
  { id: 2, name: 'Fee Reminder', text: 'नमस्ते, {name} की फीस ₹{amount} बाकी है। कृपया 3 दिन में जमा करें। - APJ School', cat: 'Fees' },
  { id: 3, name: 'PTM Invite', text: 'कल सुबह 10 बजे PTM है। {name} के साथ जरूर आएं। - APJ School', cat: 'Event' },
  { id: 4, name: 'Homework Alert', text: 'आज का होमवर्क पूरा करवाएं। {name} - Class {class}', cat: 'General' },
  { id: 5, name: 'Exam Date', text: '{name} की परीक्षा {date} को है। तैयारी करवाएं। - APJ School', cat: 'Exam' },
  { id: 6, name: 'Result Ready', text: 'Dear {father} ji, {name} ka result ready hai. Class {class} - APJ School', cat: 'Exam' },
];

function loadTemplates() {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (d && d.templates) return d.templates;
  } catch {}
  return DEFAULT_TEMPLATES;
}

function formatMsg(text, student) {
  return text
    .replace(/{name}/g, `${student.firstName || ''} ${student.lastName || ''}`.trim())
    .replace(/{father}/g, student.parentName || 'Parent')
    .replace(/{class}/g, student.class || '')
    .replace(/{phone}/g, student.parentContact || '')
    .replace(/{roll}/g, student.enrollmentNo || '')
    .replace(/{amount}/g, '500')
    .replace(/{date}/g, new Date().toLocaleDateString('en-IN'));
}

const CAT_COLORS = { Attendance: '#ef4444', Fees: '#f59e0b', Exam: '#3b82f6', Event: '#8b5cf6', General: '#10b981' };

export default function WhatsAppView() {
  const [students, setStudents] = useState([]);
  const [templates, setTemplates] = useState(loadTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [showTplModal, setShowTplModal] = useState(false);
  const [editTpl, setEditTpl] = useState(null);
  const [tplForm, setTplForm] = useState({ name: '', text: '', cat: 'General' });
  const [loading, setLoading] = useState(true);

  const token = () => localStorage.getItem('token');

  const fetchStudents = async () => {
    try {
      const res = await fetch(`${API}/students`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) setStudents(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    if (templates.length > 0 && !selectedTemplate) setSelectedTemplate(templates[0]);
  }, []);

  const saveTemplates = (newTpls) => {
    setTemplates(newTpls);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ templates: newTpls }));
  };

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    const name = `${s.firstName || ''} ${s.lastName || ''}`.toLowerCase();
    const parent = (s.parentName || '').toLowerCase();
    const phone = s.parentContact || '';
    const matchQ = !q || name.includes(q) || parent.includes(q) || phone.includes(q);
    const matchC = !filterClass || s.class === filterClass;
    return matchQ && matchC;
  });

  const toggleSelect = (id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const selectAll = () => setSelectedIds(filtered.length === selectedIds.length ? [] : filtered.map(s => s._id));

  const openTplModal = (tpl = null) => {
    setEditTpl(tpl);
    setTplForm(tpl ? { name: tpl.name, text: tpl.text, cat: tpl.cat } : { name: '', text: '', cat: 'General' });
    setShowTplModal(true);
  };

  const saveTpl = () => {
    if (!tplForm.name || !tplForm.text) return alert('Please fill all fields.');
    const newTpls = editTpl
      ? templates.map(t => t.id === editTpl.id ? { ...t, ...tplForm } : t)
      : [...templates, { id: Date.now(), ...tplForm }];
    saveTemplates(newTpls);
    setShowTplModal(false);
  };

  const deleteTpl = (id) => {
    if (!confirm('Delete this template?')) return;
    const newTpls = templates.filter(t => t.id !== id);
    saveTemplates(newTpls);
    if (selectedTemplate?.id === id) setSelectedTemplate(newTpls[0] || null);
  };

  const sendSingle = (stu) => {
    if (!selectedTemplate) return alert('Please select a message template first.');
    if (!stu.parentContact) return alert('No phone number for this student.');
    window.open(`https://wa.me/91${stu.parentContact}?text=${encodeURIComponent(formatMsg(selectedTemplate.text, stu))}`, '_blank');
  };

  const sendBulk = () => {
    if (!selectedTemplate || selectedIds.length === 0) return;
    if (!confirm(`Send "${selectedTemplate.name}" to ${selectedIds.length} students?`)) return;
    const targets = students.filter(s => selectedIds.includes(s._id) && s.parentContact);
    targets.forEach((s, i) => setTimeout(() => {
      window.open(`https://wa.me/91${s.parentContact}?text=${encodeURIComponent(formatMsg(selectedTemplate.text, s))}`, '_blank');
    }, i * 800));
  };

  const previewMsg = selectedTemplate && filtered.find(s => selectedIds.includes(s._id))
    ? formatMsg(selectedTemplate.text, filtered.find(s => selectedIds.includes(s._id)))
    : selectedTemplate?.text || 'Select a template to preview the message...';

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', height: '85vh' }}>
      {/* Template Panel */}
      <div style={{ background: 'var(--surface-color)', borderRadius: '16px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>📋 Message Templates</span>
          <button onClick={() => openTplModal()} style={{ background: '#25d366', color: 'white', border: 'none', borderRadius: '6px', padding: '5px 12px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>+ New</button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
          {templates.map(t => (
            <div key={t.id} onClick={() => setSelectedTemplate(t)} style={{ padding: '12px', border: `2px solid ${selectedTemplate?.id === t.id ? '#25d366' : 'var(--border-color)'}`, borderRadius: '8px', marginBottom: '8px', cursor: 'pointer', background: selectedTemplate?.id === t.id ? 'rgba(37,211,102,0.05)' : 'transparent', transition: '0.2s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{t.name}</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button onClick={e => { e.stopPropagation(); openTplModal(t); }} style={{ background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', padding: '2px 6px', fontSize: '0.65rem', cursor: 'pointer' }}>Edit</button>
                  <button onClick={e => { e.stopPropagation(); deleteTpl(t.id); }} style={{ background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', padding: '2px 6px', fontSize: '0.65rem', cursor: 'pointer' }}>Del</button>
                </div>
              </div>
              <span style={{ fontSize: '0.65rem', background: (CAT_COLORS[t.cat] || '#888') + '20', color: CAT_COLORS[t.cat] || '#888', padding: '1px 7px', borderRadius: '10px', fontWeight: 700 }}>{t.cat}</span>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '5px', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{t.text}</p>
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid var(--border-color)', padding: '12px', background: 'rgba(37,211,102,0.03)' }}>
          <p style={{ fontSize: '0.68rem', fontWeight: 700, color: '#075e54', marginBottom: '6px', textTransform: 'uppercase' }}>Message Preview</p>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6, minHeight: '60px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px' }}>
            {previewMsg}
          </div>
        </div>
      </div>

      {/* Students Panel */}
      <div style={{ background: 'var(--surface-color)', borderRadius: '16px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>👥 Contact List ({students.length})</span>
            {selectedIds.length > 0 && <span style={{ fontSize: '0.72rem', background: 'rgba(37,211,102,0.1)', color: '#075e54', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>{selectedIds.length} selected</span>}
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={sendBulk} disabled={selectedIds.length === 0 || !selectedTemplate} style={{ background: selectedIds.length > 0 && selectedTemplate ? '#25d366' : '#94a3b8', color: 'white', border: 'none', borderRadius: '6px', padding: '5px 10px', fontSize: '0.75rem', fontWeight: 700, cursor: selectedIds.length > 0 ? 'pointer' : 'default', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Send size={13} /> Send to Selected
            </button>
          </div>
        </div>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '150px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone..." style={{ width: '100%', paddingLeft: '30px', padding: '7px 10px 7px 30px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '0.8rem', background: 'var(--surface-color)', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <select value={filterClass} onChange={e => setFilterClass(e.target.value)} style={{ padding: '7px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '0.8rem', background: 'var(--surface-color)', color: 'var(--text-primary)', outline: 'none' }}>
            <option value="">All Classes</option>
            {[...new Set(students.map(s => s.class))].filter(Boolean).sort().map(c => <option key={c} value={c}>Class {c}</option>)}
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={filtered.length > 0 && selectedIds.length === filtered.length} onChange={selectAll} />
            All
          </label>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading...</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px', opacity: 0.3 }}>👥</div>
              <p style={{ fontWeight: 600, marginBottom: '6px' }}>No contacts yet</p>
              <p style={{ fontSize: '0.82rem', marginBottom: '16px' }}>Add students in the Student Panel first.</p>
            </div>
          ) : filtered.map(s => (
            <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderBottom: '1px solid var(--border-color)' }}>
              <input type="checkbox" checked={selectedIds.includes(s._id)} onChange={() => toggleSelect(s._id)} style={{ width: '16px', height: '16px', flexShrink: 0 }} />
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #1e3a8a, #c5a059)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0 }}>
                {(s.firstName || '?').charAt(0)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{s.firstName} {s.lastName}</p>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Class {s.class}-{s.section || 'A'} · {s.parentName} · {s.parentContact || 'No phone'}</p>
              </div>
              <div style={{ display: 'flex', gap: '5px', flexShrink: 0 }}>
                <button onClick={() => sendSingle(s)} title="Send WhatsApp" style={{ width: '30px', height: '30px', background: s.parentContact ? '#25d366' : '#9ca3af', border: 'none', borderRadius: '50%', color: 'white', fontSize: '14px', cursor: s.parentContact ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>💬</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Template Modal */}
      {showTplModal && (
        <Modal title={editTpl ? 'Edit Template' : 'New Template'} onClose={() => setShowTplModal(false)}>
          <FormGroup label="Template Name *"><input value={tplForm.name} onChange={e => setTplForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g., Fee Reminder" className="input-field" /></FormGroup>
          <FormGroup label="Message · Variables: {name} {father} {class} {phone} {amount} {date}">
            <textarea value={tplForm.text} onChange={e => setTplForm(f => ({ ...f, text: e.target.value }))} rows={4} placeholder="नमस्ते {father} जी..." className="input-field" style={{ resize: 'vertical' }} />
          </FormGroup>
          <FormGroup label="Category">
            <select value={tplForm.cat} onChange={e => setTplForm(f => ({ ...f, cat: e.target.value }))} className="input-field">
              {['General','Attendance','Fees','Exam','Event'].map(c => <option key={c}>{c}</option>)}
            </select>
          </FormGroup>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '16px' }}>
            <button onClick={() => setShowTplModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={saveTpl} style={{ padding: '8px 16px', background: '#25d366', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 700 }}>Save Template</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div style={{ background: 'var(--surface-color)', borderRadius: '12px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 700, fontSize: '1rem' }}>{title}</span>
          <button onClick={onClose} style={{ fontSize: '20px', color: 'var(--text-secondary)', cursor: 'pointer', background: 'none', border: 'none' }}>×</button>
        </div>
        <div style={{ padding: '20px' }}>{children}</div>
      </div>
    </div>
  );
}

function FormGroup({ label, children }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px', textTransform: 'uppercase' }}>{label}</label>
      {children}
    </div>
  );
}
