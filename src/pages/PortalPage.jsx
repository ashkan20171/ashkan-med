import { useMemo, useState } from 'react';
import { Activity, BarChart3, Building2, CalendarDays, CheckCircle2, ClipboardList, Clock3, HeartPulse, LifeBuoy, LogOut, MessageCircle, Pill, Settings2, ShieldCheck, Stethoscope, UserRound, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAppointments, cancelAppointment, rescheduleAppointment, getAvailableSlots } from '../services/appointmentService';
import { financeService } from '../services/financeService';

const roleNames = { patient: 'بیمار', doctor: 'پزشک', staff: 'منشی', admin: 'مدیر سامانه' };
const money = value => new Intl.NumberFormat('fa-IR').format(value) + ' تومان';

export default function PortalPage({ navigate }) {
  const { user, signOut } = useAuth();
  const [allAppointments, setAllAppointments] = useState(getAppointments);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const refresh = () => setAllAppointments(getAppointments());
  const cancel = id => { if (!window.confirm('آیا از لغو این نوبت مطمئن هستید؟')) return; cancelAppointment(id); refresh(); setNotice('نوبت با موفقیت لغو شد.'); };
  const saveReschedule = event => { event.preventDefault(); try { rescheduleAppointment(editing.id, editing.date, editing.time); refresh(); setEditing(null); setNotice('درخواست تغییر زمان ثبت شد.'); } catch (error) { setNotice(error.message); } };
  const myAppointments = useMemo(() => allAppointments.filter(item => item.userId === user?.id || (user?.email && item.userEmail === user.email)), [allAppointments, user]);
  const isAdmin = user?.role === 'admin';
  const isDoctor = user?.role === 'doctor';
  const isPatient = user?.role === 'patient';
  const appointments = isAdmin ? allAppointments : isPatient ? myAppointments : allAppointments.filter(item => item.doctor && user?.name && item.doctor.includes(user.name));
  const pending = appointments.filter(item => item.status === 'در انتظار تأیید').length;
  const leave = () => { signOut(); navigate('/'); };
  const cards = isPatient ? [
    [CalendarDays, 'نوبت‌های من', 'درخواست‌های ثبت‌شده و وضعیت نوبت‌های خود را پیگیری کنید.', '/'],
    [ClipboardList, 'پرونده پزشکی', 'سوابق و اطلاعات درمانی ثبت‌شده را مشاهده کنید.', '/records'],
    [Wallet, 'پرداخت‌ها و کیف پول', 'تراکنش‌ها و رسیدهای پرداخت آزمایشی.', '/billing'],
    [ShieldCheck, 'بیمه درمانی', 'اطلاعات بیمه و پوشش‌های درمانی.', '/insurance'],
    [Pill, 'نسخه‌های پزشکی', 'نسخه‌ها و داروهای تجویزشده.', '/prescriptions'],
    [MessageCircle, 'پیام‌ها', 'ارتباط با پزشک و مرکز درمانی.', '/messages'],
    [Activity, 'آزمایش‌ها', 'مشاهده نتایج و سوابق آزمایشگاهی.', '/laboratory'],
    [Settings2, 'تنظیمات حساب', 'مدیریت پروفایل، زبان و اعلان‌ها.', '/settings'],
  ] : isDoctor ? [
    [CalendarDays, 'برنامه کاری و نوبت‌ها', 'تنظیم روزهای کاری، ساعات ویزیت، استراحت و تعطیلات.', '/schedule'],
    [ClipboardList, 'پرونده بیماران', 'دسترسی نمایشی به پرونده‌های پزشکی.', '/records'],
    [Pill, 'نسخه‌نویسی', 'مدیریت نسخه‌های پزشکی آزمایشی.', '/prescriptions'],
    [Activity, 'مشاوره آنلاین', 'ورود به فضای مشاوره ویزیت از راه دور.', '/telemedicine'],
    [MessageCircle, 'پیام‌ها', 'گفت‌وگو با بیماران و همکاران.', '/messages'],
    [BarChart3, 'گزارش عملکرد', 'مرور شاخص‌های خدمات و نوبت‌ها.', '/reports'],
    [Settings2, 'تنظیمات حساب', 'مدیریت پروفایل و ترجیحات.', '/settings'],
  ] : [
    [Building2, 'مدیریت کلینیک‌ها', 'مدیریت مراکز درمانی، شعب و خدمات.', '/clinics'],
    [BarChart3, 'گزارش‌ها و تحلیل', 'شاخص‌های نوبت، مالی و خدمات درمانی.', '/reports'],
    [Wallet, 'امور مالی', 'مرور تراکنش‌ها و پرداخت‌های آزمایشی.', '/billing'],
    [ShieldCheck, 'بیمه‌ها', 'مدیریت اطلاعات بیمه‌ای سامانه.', '/insurance'],
    [MessageCircle, 'پیام‌ها', 'پیگیری مکاتبات و پیام‌های سامانه.', '/messages'],
    [Settings2, 'تنظیمات سامانه', 'تنظیم زبان، تقویم و پوسته.', '/settings'],
  ];
  const stats = isAdmin ? [
    [ClipboardList, allAppointments.length, 'کل نوبت‌های ثبت‌شده'],
    [Clock3, allAppointments.filter(a => a.status === 'در انتظار تأیید').length, 'در انتظار تأیید'],
    [CheckCircle2, allAppointments.filter(a => a.status === 'تأیید شده').length, 'نوبت‌های تأییدشده'],
    [Wallet, money(financeService.list().filter(t => t.status === 'موفق').reduce((sum,t) => sum + Number(t.amount || 0), 0)), 'پرداخت‌های موفق'],
  ] : [
    [CalendarDays, appointments.length, isPatient ? 'نوبت‌های من' : 'نوبت‌های مرتبط'],
    [Clock3, pending, 'در انتظار تأیید'],
    [CheckCircle2, appointments.filter(a => a.status === 'تأیید شده').length, 'تأییدشده'],
  ];
  return <main className="system-page portal-page"><section className="portal-shell"><header className="portal-header"><a className="brand" href="#/"><span className="brand-mark"><HeartPulse/></span><span>Ashkan<span className="brand-light">Med</span><small>پنل کاربری</small></span></a><button className="btn btn-ghost" onClick={leave}><LogOut size={16}/> خروج</button></header>
    <div className="portal-welcome"><span className="eyebrow">پنل {roleNames[user?.role] || 'کاربری'}</span><h1>سلام، {user?.name || 'کاربر'} 👋</h1><p>{isPatient ? 'از اینجا می‌توانید نوبت‌ها، پرونده پزشکی و خدمات درمانی خود را مدیریت کنید.' : isDoctor ? 'نمای کلی خدمات پزشکی و ابزارهای موردنیاز برای مدیریت امور درمانی شما.' : 'نمای مدیریتی سامانه و دسترسی سریع به ابزارهای عملیاتی Ashkan Med.'}</p></div>
    <div className="portal-stats">{stats.map(([Icon,value,label])=><article className="portal-stat" key={label}><span><Icon size={19}/></span><strong>{value}</strong><small>{label}</small></article>)}</div>
    <div className="portal-section-title"><div><span className="eyebrow">QUICK ACCESS</span><h2>دسترسی سریع</h2></div>{isPatient && <button className="btn btn-primary" onClick={()=>navigate('/doctors')}><CalendarDays size={16}/> رزرو نوبت جدید</button>}</div>
    <div className="portal-cards">{cards.map(([Icon,title,description,path])=><article key={title}><span><Icon/></span><h3>{title}</h3><p>{description}</p><button className="text-link" onClick={()=>navigate(path)}>ورود به بخش ←</button></article>)}</div>
    <section className="portal-appointments"><div><span className="eyebrow">APPOINTMENT OVERVIEW</span><h2>{isPatient ? 'آخرین نوبت‌های من' : isDoctor ? 'نوبت‌های مرتبط با پزشک' : 'آخرین نوبت‌های سامانه'}</h2></div>{appointments.length ? <div className="table-wrap"><table className="staff-table"><thead><tr><th>کد پیگیری</th><th>بیمار</th><th>پزشک</th><th>تاریخ</th><th>ساعت</th><th>وضعیت</th>{isPatient && <th>عملیات</th>}</tr></thead><tbody>{appointments.slice(0,6).map(item=><tr key={item.id}><td>{item.id}</td><td>{item.name}</td><td>{item.doctor}</td><td>{item.date}</td><td>{item.time}</td><td><span className="status-pill">{item.status}</span></td>{isPatient && <td className="staff-row-actions">{item.status !== 'لغو شده' && item.status !== 'انجام شده' && <><button title="تغییر زمان" onClick={()=>setEditing({id:item.id,date:item.date,time:item.time,doctor:item.doctor})}>تغییر زمان</button><button title="لغو نوبت" onClick={()=>cancel(item.id)}>لغو</button></>}</td>}</tr>)}</tbody></table></div> : <div className="portal-empty"><CalendarDays/><b>{isPatient ? 'هنوز نوبتی ثبت نکرده‌اید.' : 'در حال حاضر نوبتی برای نمایش وجود ندارد.'}</b><small>{isPatient ? 'برای شروع، پزشک موردنظر خود را انتخاب و نوبت رزرو کنید.' : 'با ثبت نوبت‌های جدید، اطلاعات این بخش نمایش داده می‌شود.'}</small>{isPatient && <button className="btn btn-primary" onClick={()=>navigate('/doctors')}>جستجوی پزشک</button>}</div>}</section>
    {notice && <p className="form-success" role="status">{notice}</p>}
    {editing && <form className="staff-form portal-reschedule" onSubmit={saveReschedule}><div className="section-heading"><div><span className="eyebrow">RESCHEDULE</span><h2>تغییر زمان نوبت</h2></div><button type="button" className="icon-btn" onClick={()=>setEditing(null)}>×</button></div><div className="staff-form-grid"><label>تاریخ جدید<input type="date" required min={new Date().toISOString().slice(0,10)} value={editing.date} onChange={e=>setEditing({...editing,date:e.target.value,time:''})}/></label><label>ساعت جدید<select required value={editing.time} onChange={e=>setEditing({...editing,time:e.target.value})}><option value="">انتخاب ساعت</option>{getAvailableSlots({doctor:editing.doctor,date:editing.date}).map(time=><option key={time}>{time}</option>)}</select></label></div><button className="btn btn-primary" type="submit">ثبت درخواست تغییر زمان</button></form>}
    <div className="portal-footnote"><ShieldCheck size={16}/> داده‌ها در این نسخه نمایشی در حافظه مرورگر ذخیره می‌شوند؛ کنترل دسترسی نهایی پس از اتصال Backend پیاده‌سازی خواهد شد.</div><button className="portal-help-link" onClick={()=>navigate('/help')}><LifeBuoy size={16}/> راهنمای استفاده از سامانه</button>
  </section></main>;
}
