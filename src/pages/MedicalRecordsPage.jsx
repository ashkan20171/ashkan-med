import { useMemo, useState } from 'react';
import { Activity, ArrowRight, ClipboardList, FileHeart, FilePlus2, FileText, FlaskConical, HeartPulse, Pill, Search, ShieldCheck, Trash2, UploadCloud, X } from 'lucide-react';
import { medicalRecordService } from '../services/medicalRecordService';
import { useAuth } from '../context/AuthContext';

const types = [
  { id: 'all', label: 'همه سوابق', icon: ClipboardList },
  { id: 'visit', label: 'ویزیت‌ها', icon: FileHeart },
  { id: 'lab', label: 'آزمایش‌ها', icon: FlaskConical },
  { id: 'prescription', label: 'نسخه‌ها', icon: Pill },
  { id: 'document', label: 'مدارک', icon: FileText },
];
const typeLabels = { visit: 'ویزیت', lab: 'آزمایش', prescription: 'نسخه', document: 'مدرک' };
const formatDate = (value) => { try { return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(`${value}T12:00:00`)); } catch { return value; } };

export default function MedicalRecordsPage({ navigate }) {
  const { user } = useAuth();
  const [records, setRecords] = useState(() => medicalRecordService.list());
  const [activeType, setActiveType] = useState('all');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ title: '', type: 'document', doctor: '', date: new Date().toISOString().slice(0, 10), note: '' });
  const visible = useMemo(() => records.filter((r) => (activeType === 'all' || r.type === activeType) && `${r.title} ${r.doctor} ${r.note}`.toLowerCase().includes(query.toLowerCase())), [records, activeType, query]);
  const submit = (event) => { event.preventDefault(); if (!form.title.trim()) return; setRecords(medicalRecordService.add({ ...form, patientId: user?.email || 'demo-patient' })); setForm({ title: '', type: 'document', doctor: '', date: new Date().toISOString().slice(0, 10), note: '' }); setShowForm(false); setNotice('سابقه پزشکی با موفقیت به پرونده آزمایشی اضافه شد.'); window.setTimeout(() => setNotice(''), 3500); };
  const remove = (id) => { setRecords(medicalRecordService.remove(id)); };
  return <main className="system-page records-page"><section className="records-shell">
    <header className="records-header"><a className="brand" href="#/"><span className="brand-mark"><HeartPulse/></span><span>Ashkan<span className="brand-light">Med</span><small>پرونده الکترونیک سلامت</small></span></a><button className="btn btn-ghost" onClick={() => navigate(user?.role === 'doctor' ? '/doctor' : '/patient')}><ArrowRight size={16}/> بازگشت به پنل</button></header>
    <div className="records-hero"><div><span className="eyebrow">PERSONAL HEALTH RECORD</span><h1>پرونده سلامت من</h1><p>سوابق ویزیت، آزمایش‌ها، نسخه‌ها و مدارک پزشکی را در یک نگاه مدیریت کنید.</p></div><div className="records-hero-icon"><FileHeart size={38}/></div></div>
    <div className="records-privacy"><ShieldCheck size={19}/><span><b>حریم خصوصی مهم است</b><small>این نسخه صرفاً نمایشی است؛ اطلاعات ثبت‌شده فقط در حافظه محلی همین مرورگر نگهداری می‌شود و برای اطلاعات واقعی پزشکی مناسب نیست.</small></span></div>
    <div className="records-stats"><article><span><ClipboardList/></span><b>{records.length}</b><small>کل سوابق</small></article><article><span><FlaskConical/></span><b>{records.filter(r=>r.type==='lab').length}</b><small>آزمایش‌ها</small></article><article><span><Pill/></span><b>{records.filter(r=>r.type==='prescription').length}</b><small>نسخه‌ها</small></article><article><span><Activity/></span><b>{records.filter(r=>r.type==='visit').length}</b><small>ویزیت‌ها</small></article></div>
    <section className="records-content"><div className="records-toolbar"><div><h2>تاریخچه پزشکی</h2><p>سوابق ثبت‌شده در پرونده شما</p></div><button className="btn btn-primary" onClick={()=>setShowForm(!showForm)}>{showForm?<X size={16}/>:<FilePlus2 size={16}/>} {showForm?'بستن فرم':'افزودن سابقه'}</button></div>
    {showForm && <form className="record-form" onSubmit={submit}><label>عنوان سابقه<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="مثلاً نتیجه آزمایش تیروئید"/></label><label>نوع سابقه<select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="document">مدرک پزشکی</option><option value="visit">ویزیت</option><option value="lab">آزمایش</option><option value="prescription">نسخه</option></select></label><label>پزشک یا مرکز<input value={form.doctor} onChange={e=>setForm({...form,doctor:e.target.value})} placeholder="نام پزشک یا مرکز درمانی"/></label><label>تاریخ<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label className="record-form-wide">توضیحات<textarea rows="3" value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="توضیحات تکمیلی..."/></label><div className="record-form-wide record-form-actions"><span><UploadCloud size={16}/> بارگذاری فایل در نسخه فرانت‌اند بعدی فعال می‌شود.</span><button className="btn btn-primary" type="submit">ذخیره سابقه</button></div></form>}
    <div className="records-filter-row"><div className="records-tabs">{types.map(({id,label,icon:Icon})=><button key={id} className={activeType===id?'active':''} onClick={()=>setActiveType(id)}><Icon size={15}/>{label}</button>)}</div><label className="records-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جستجو در سوابق..."/></label></div>
    <div className="record-list">{visible.length ? visible.map((record)=><article className="record-item" key={record.id}><div className={`record-type-icon ${record.type}`} >{record.type==='lab'?<FlaskConical/>:record.type==='prescription'?<Pill/>:record.type==='visit'?<FileHeart/>:<FileText/>}</div><div className="record-main"><div className="record-title-line"><h3>{record.title}</h3><span className="record-status">{record.status}</span></div><p>{record.doctor || 'مرکز درمانی ثبت نشده'}</p>{record.note&&<small>{record.note}</small>}<div className="record-meta"><span>{typeLabels[record.type] || 'مدرک'}</span><span>•</span><span>{formatDate(record.date)}</span><span>•</span><span>{record.id}</span></div></div><button className="record-delete" onClick={()=>remove(record.id)} title="حذف سابقه" aria-label="حذف سابقه"><Trash2 size={17}/></button></article>) : <div className="empty-state"><FileHeart size={32}/><h3>سابقه‌ای پیدا نشد</h3><p>عبارت جستجو یا دسته‌بندی انتخاب‌شده را تغییر دهید.</p></div>}</div>
    </section><footer className="records-footer"><ShieldCheck size={15}/> Ashkan Med · نسخه نمایشی فرانت‌اند</footer>{notice&&<div className="staff-toast">{notice}</div>}
  </section></main>;
}
