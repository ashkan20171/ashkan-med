import { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock3, ClipboardList, Search, UserPlus, XCircle, RefreshCw, Printer } from 'lucide-react';
import { listReceptionAppointments, registerWalkIn, updateReceptionStatus } from '../services/receptionService';

export default function ReceptionDashboard({ navigate }) {
  const [items, setItems] = useState(listReceptionAppointments);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('همه');
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', doctor: 'دکتر نازنین احمدی', specialty: 'قلب و عروق', date: '', time: '', notes: '' });
  const pending = items.filter(x => x.status === 'در انتظار تأیید').length;
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = items.filter(x => x.date === today).length;
  const filtered = useMemo(() => items.filter(x => {
    const term = query.trim().toLowerCase();
    const match = !term || [x.name, x.phone, x.id, x.doctor].some(v => String(v || '').toLowerCase().includes(term));
    return match && (filter === 'همه' || x.status === filter);
  }), [items, query, filter]);
  const changeStatus = (id, status) => { setItems(updateReceptionStatus(id, status)); setToast('وضعیت نوبت به‌روزرسانی شد.'); setTimeout(() => setToast(''), 2500); };
  const submitWalkIn = e => { e.preventDefault(); if (!form.name.trim() || !/^09\d{9}$/.test(form.phone) || !form.date || !form.time) return; const item = registerWalkIn(form); setItems(listReceptionAppointments()); setShowForm(false); setForm({ name: '', phone: '', doctor: 'دکتر نازنین احمدی', specialty: 'قلب و عروق', date: '', time: '', notes: '' }); setToast(`نوبت حضوری ثبت شد؛ ${item.id}`); setTimeout(() => setToast(''), 4000); };
  return <main className="staff-dashboard container">
    <header className="staff-header"><div><span className="eyebrow">ASHKAN MED · RECEPTION</span><h1>پنل مدیریت پذیرش</h1><p>مدیریت نوبت‌ها، مراجعه‌کنندگان و صف انتظار کلینیک</p></div><div className="staff-actions"><button className="btn btn-ghost" onClick={() => navigate('/')} >صفحه اصلی</button><button className="btn btn-primary" onClick={() => setShowForm(v => !v)}><UserPlus size={17}/> ثبت نوبت حضوری</button></div></header>
    <section className="staff-stats"><article className="staff-stat"><span><ClipboardList/></span><strong>{items.length}</strong><small>کل نوبت‌ها</small></article><article className="staff-stat"><span><Clock3/></span><strong>{pending}</strong><small>در انتظار تأیید</small></article><article className="staff-stat"><span><CalendarDays/></span><strong>{todayCount}</strong><small>مراجعه امروز</small></article><article className="staff-stat"><span><CheckCircle2/></span><strong>{items.filter(x => x.status === 'تأیید شده').length}</strong><small>تأیید شده</small></article></section>
    {showForm && <form className="staff-form" onSubmit={submitWalkIn}><div className="section-heading"><div><span className="eyebrow">WALK-IN APPOINTMENT</span><h2>ثبت نوبت حضوری جدید</h2></div><button type="button" className="icon-btn" onClick={() => setShowForm(false)}>×</button></div><div className="staff-form-grid"><label>نام بیمار<input required value={form.name} onChange={e => setForm({...form,name:e.target.value})} placeholder="نام و نام خانوادگی"/></label><label>شماره موبایل<input required inputMode="numeric" pattern="09[0-9]{9}" value={form.phone} onChange={e => setForm({...form,phone:e.target.value})} placeholder="09123456789"/></label><label>پزشک<input value={form.doctor} onChange={e => setForm({...form,doctor:e.target.value})}/></label><label>تخصص<input value={form.specialty} onChange={e => setForm({...form,specialty:e.target.value})}/></label><label>تاریخ مراجعه<input required type="date" value={form.date} onChange={e => setForm({...form,date:e.target.value})}/></label><label>ساعت مراجعه<input required type="time" value={form.time} onChange={e => setForm({...form,time:e.target.value})}/></label></div><button className="btn btn-primary" type="submit">ثبت و تأیید نوبت</button></form>}
    <section className="staff-list"><div className="staff-list-head"><div><span className="eyebrow">APPOINTMENT DESK</span><h2>مدیریت نوبت‌ها</h2></div><button className="icon-btn" title="بارگذاری مجدد" onClick={() => setItems(listReceptionAppointments())}><RefreshCw size={17}/></button></div><div className="staff-toolbar"><div className="staff-search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="جستجو نام، موبایل، کد پیگیری یا پزشک"/></div><select value={filter} onChange={e => setFilter(e.target.value)}><option>همه</option><option>در انتظار تأیید</option><option>تأیید شده</option><option>لغو شده</option><option>انجام شده</option></select></div>
    {filtered.length ? <div className="table-wrap"><table className="staff-table"><thead><tr><th>کد پیگیری</th><th>بیمار</th><th>شماره تماس</th><th>پزشک</th><th>تاریخ و ساعت</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>{filtered.map(a => <tr key={a.id}><td><b>{a.id}</b></td><td>{a.name}</td><td dir="ltr">{a.phone}</td><td>{a.doctor}</td><td>{a.date} · {a.time}</td><td><span className="status-pill">{a.status}</span></td><td className="staff-row-actions">{a.status !== 'تأیید شده' && <button title="تأیید" onClick={() => changeStatus(a.id,'تأیید شده')}><CheckCircle2 size={17}/></button>}{a.status !== 'لغو شده' && <button title="لغو" onClick={() => changeStatus(a.id,'لغو شده')}><XCircle size={17}/></button>}<button title="چاپ" onClick={() => window.print()}><Printer size={17}/></button></td></tr>)}</tbody></table></div> : <div className="empty-state"><ClipboardList/><h3>نوبتی پیدا نشد</h3><p>عبارت جستجو یا فیلتر وضعیت را تغییر دهید.</p></div>}</section>
    {toast && <div className="staff-toast" role="status">{toast}</div>}
  </main>;
}
