import { useMemo, useState } from 'react';
import { Activity, Download, FileClock, Filter, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { auditService } from '../services/auditService.js';
import { accessService } from '../services/accessService.js';

const actionLabels = { login: 'ورود', logout: 'خروج', create: 'ایجاد', update: 'ویرایش', delete: 'حذف' };
const moduleLabels = { auth: 'احراز هویت', appointments: 'نوبت‌دهی', access: 'دسترسی‌ها', staff: 'پرسنل', clinics: 'کلینیک‌ها', resources: 'منابع', finance: 'مالی' };
export default function AuditLogPage({ navigate }) {
  const users = useMemo(() => accessService.users(), []);
  const [filters, setFilters] = useState({ query: '', action: 'all', module: 'all', actorId: '', from: '', to: '' });
  const [events, setEvents] = useState(() => auditService.list());
  const filtered = auditService.list(filters);
  const update = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  const exportCsv = () => {
    const blob = new Blob(['\uFEFF', auditService.exportCsv(filtered)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'ashkan-med-audit-log.csv'; anchor.click();
    URL.revokeObjectURL(url);
  };
  const clear = () => {
    if (!window.confirm('تمام رخدادهای ثبت‌شده در این مرورگر پاک شوند؟')) return;
    auditService.clear(); setEvents([]); 
  };
  const dateTime = (value) => {
    try { return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
    catch { return value; }
  };
  return <main className="system-page" dir="rtl">
    <header className="system-topbar"><button className="btn btn-ghost small" onClick={() => navigate('/admin')}>بازگشت به مدیریت</button><div className="clinic-top-title"><FileClock size={21}/><strong>گزارش رویدادها و تاریخچه فعالیت</strong></div><span className="muted">Ashkan Med</span></header>
    <section className="clinic-content">
      <div className="clinic-heading"><div><span className="eyebrow">AUDIT & ACTIVITY HISTORY</span><h1>گزارش فعالیت کاربران</h1><p>ردیابی ورود و خروج، تغییرات مدیریتی و عملیات مهم سامانه</p></div><button className="btn btn-primary" onClick={exportCsv}><Download size={17}/> خروجی CSV</button></div>
      <div className="clinic-stats"><article className="clinic-stat"><span><Activity size={19}/></span><div><strong>{events.length.toLocaleString('fa-IR')}</strong><small>رخدادهای ثبت‌شده</small></div></article><article className="clinic-stat"><span><ShieldCheck size={19}/></span><div><strong>{new Set(events.map((e) => e.actor?.id)).size.toLocaleString('fa-IR')}</strong><small>کاربران فعال در گزارش</small></div></article><article className="clinic-stat"><span><Filter size={19}/></span><div><strong>{filtered.length.toLocaleString('fa-IR')}</strong><small>نتایج فیلترشده</small></div></article></div>
      <div className="audit-toolbar"><label className="clinic-search"><Search size={17}/><input value={filters.query} onChange={(e) => update('query', e.target.value)} placeholder="جستجوی کاربر، شناسه یا شرح رخداد..."/></label><select value={filters.actorId} onChange={(e) => update('actorId', e.target.value)}><option value="">همه کاربران</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select><select value={filters.action} onChange={(e) => update('action', e.target.value)}><option value="all">همه عملیات</option>{Object.entries(actionLabels).map(([id,label]) => <option key={id} value={id}>{label}</option>)}</select><select value={filters.module} onChange={(e) => update('module', e.target.value)}><option value="all">همه ماژول‌ها</option>{Object.entries(moduleLabels).map(([id,label]) => <option key={id} value={id}>{label}</option>)}</select><label>از تاریخ<input type="date" value={filters.from} onChange={(e) => update('from',e.target.value)}/></label><label>تا تاریخ<input type="date" value={filters.to} onChange={(e) => update('to',e.target.value)}/></label></div>
      <div className="audit-list-head"><strong>فهرست رخدادها</strong><button className="btn btn-ghost small" onClick={() => { setFilters({ query:'',action:'all',module:'all',actorId:'',from:'',to:'' }); setEvents(auditService.list()); }}>پاک‌کردن فیلترها</button></div>
      {filtered.length ? <div className="audit-table-wrap"><table className="audit-table"><thead><tr><th>زمان</th><th>کاربر</th><th>عملیات</th><th>ماژول</th><th>شرح</th><th>شناسه</th><th>تغییرات</th></tr></thead><tbody>{filtered.map((event) => <tr key={event.id}><td>{dateTime(event.occurredAt)}</td><td><strong>{event.actor?.name || 'سیستم'}</strong><small>{event.actor?.role || ''}</small></td><td><span className={`audit-action ${event.action}`}>{actionLabels[event.action] || event.action}</span></td><td>{moduleLabels[event.module] || event.module}</td><td>{event.description}</td><td dir="ltr">{event.entityId || '—'}</td><td>{Object.keys(event.changes || {}).length ? Object.entries(event.changes).map(([key,change]) => `${key}: ${change.before ?? '—'} ← ${change.after ?? '—'}`).join('؛ ') : '—'}</td></tr>)}</tbody></table></div> : <div className="clinic-empty"><FileClock size={30}/><strong>رخدادی مطابق فیلترها پیدا نشد.</strong><span>پس از انجام عملیات، رویدادهای جدید در این بخش نمایش داده می‌شوند.</span></div>}
      <div className="resource-bookings audit-note"><strong><ShieldCheck size={17}/> ملاحظات حریم خصوصی و امنیت</strong><p className="muted">این نسخه گزارش‌ها را فقط در LocalStorage همین مرورگر نگه می‌دارد و حداکثر ۲۰۰۰ رویداد اخیر را حفظ می‌کند. مقادیر حساس مانند نام، ایمیل، تلفن، گذرواژه و اطلاعات پزشکی عمداً وارد جزئیات تغییرات نمی‌شوند. ثبت قطعی و غیرقابل‌دستکاری باید در Backend و پایگاه داده انجام شود.</p><button className="btn btn-ghost small danger-text" onClick={clear}><Trash2 size={15}/> پاک‌کردن گزارش‌های محلی</button></div>
    </section>
  </main>;
}
