import { useMemo, useState } from 'react';
import { ArrowRight, Video, VideoOff, Mic, MicOff, Phone, CalendarDays, Clock3, MessageCircle, ClipboardList, Plus, X, ShieldCheck, UserRound, Monitor, CheckCircle2, Send, PhoneCall, Headphones } from 'lucide-react';
import { telemedicineService } from '../services/telemedicineService';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

const fmtDate = value => value ? new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(`${value}T12:00:00`)) : '—';
const statusLabels = { scheduled: 'برنامه‌ریزی‌شده', waiting: 'در اتاق انتظار', active: 'در حال برگزاری', completed: 'پایان‌یافته', cancelled: 'لغوشده' };

export default function TelemedicinePage({ navigate }) {
  const { user } = useAuth();
  const { language } = usePreferences();
  const isEn = language === 'en';
  const role = user?.role || 'patient';
  const [sessions, setSessions] = useState(() => telemedicineService.list());
  const [activeId, setActiveId] = useState(null);
  const [modal, setModal] = useState(false);
  const [message, setMessage] = useState('');
  const [notes, setNotes] = useState('');
  const [muted, setMuted] = useState(false);
  const [camera, setCamera] = useState(true);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ patientName: 'کاربر آزمایشی', doctorName: 'دکتر نمونه', specialty: 'پزشک عمومی', date: '', time: '10:00', duration: 20, type: 'video', reason: '' });
  const refresh = () => setSessions(telemedicineService.list());
  const active = sessions.find(s => s.id === activeId);
  const mine = useMemo(() => sessions.filter(s => role === 'doctor' ? s.doctorId === (user?.id || 'demo-doctor') || s.doctorId === 'demo-doctor' : s.patientId === (user?.id || 'demo-patient') || s.patientId === 'demo-patient'), [sessions, role, user]);
  const upcoming = mine.filter(s => ['scheduled','waiting','active'].includes(s.status));
  const history = mine.filter(s => ['completed','cancelled'].includes(s.status));
  const notify = text => { setNotice(text); window.setTimeout(() => setNotice(''), 2600); };
  const createSession = e => {
    e.preventDefault();
    telemedicineService.create({ ...form, patientId: user?.id || 'demo-patient', doctorId: 'demo-doctor' });
    refresh(); setModal(false); notify('جلسه مشاوره ثبت شد.');
  };
  const enterRoom = session => {
    telemedicineService.updateStatus(session.id, 'active');
    refresh(); setActiveId(session.id); setNotes(session.notes || '');
  };
  const finish = () => {
    telemedicineService.saveNotes(active.id, notes);
    telemedicineService.updateStatus(active.id, 'completed');
    refresh(); setActiveId(null); notify('جلسه پایان یافت و خلاصه ذخیره شد.');
  };
  const sendMessage = e => {
    e.preventDefault();
    if (!message.trim() || !active) return;
    telemedicineService.addMessage(active.id, { sender: role, senderName: role === 'doctor' ? active.doctorName : active.patientName, text: message.trim() });
    setMessage(''); refresh();
  };
  const cancel = id => { telemedicineService.updateStatus(id, 'cancelled'); refresh(); notify('جلسه لغو شد.'); };
  return <main className="tele-page">
    <header className="tele-top"><button className="btn btn-ghost small" onClick={()=>navigate(role==='doctor'?'/doctor':'/patient')}><ArrowRight size={15}/>{isEn?'Dashboard':'بازگشت به داشبورد'}</button><span className="tele-safe"><ShieldCheck size={15}/>{isEn?'Private consultation workspace':'فضای مشاوره خصوصی'}</span></header>
    <section className="tele-hero"><div><span className="tele-eyebrow">{isEn?'ASHKAN MED · TELEHEALTH':'ASHKAN MED · سلامت دیجیتال'}</span><h1>{isEn?'Online consultation':'ویزیت آنلاین'}</h1><p>{isEn?'Book and manage remote consultations with your care team.':'جلسات مشاوره از راه دور را برنامه‌ریزی و مدیریت کنید.'}</p></div><button className="btn btn-primary" onClick={()=>setModal(true)}><Plus size={16}/>{isEn?'Book consultation':'رزرو مشاوره'}</button></section>
    <section className="tele-stats"><article><CalendarDays/><div><small>جلسات پیش‌رو</small><b>{upcoming.length.toLocaleString('fa-IR')}</b></div></article><article><CheckCircle2/><div><small>جلسات تکمیل‌شده</small><b>{history.filter(s=>s.status==='completed').length.toLocaleString('fa-IR')}</b></div></article><article><Clock3/><div><small>مدت پیش‌فرض جلسه</small><b>۲۰ دقیقه</b></div></article></section>
    <section className="tele-layout"><div className="tele-main-panel"><div className="tele-section-title"><div><h2>جلسات مشاوره</h2><p>نوبت‌های آینده و وضعیت هر جلسه</p></div><span>{upcoming.length} جلسه</span></div>
      {upcoming.length ? <div className="tele-session-list">{upcoming.map(s=><article className="tele-session" key={s.id}><div className="tele-date-tile"><b>{new Date(`${s.date}T12:00:00`).getDate().toLocaleString('fa-IR')}</b><small>{new Intl.DateTimeFormat('fa-IR',{month:'short'}).format(new Date(`${s.date}T12:00:00`))}</small></div><div className="tele-session-info"><div className="tele-session-head"><b>{role==='doctor'?s.patientName:s.doctorName}</b><span className={`tele-status ${s.status}`}>{statusLabels[s.status]}</span></div><p>{s.specialty} · {s.type==='video'?'تماس تصویری':'تماس صوتی'}</p><small><CalendarDays size={13}/>{fmtDate(s.date)} <Clock3 size={13}/>{s.time} · {s.duration} دقیقه</small></div><div className="tele-session-actions"><button className="btn btn-primary small" onClick={()=>enterRoom(s)}><Video size={14}/> ورود به جلسه</button>{s.status!=='active'&&<button className="tele-cancel" onClick={()=>cancel(s.id)}>لغو</button>}</div></article>)}</div> : <div className="tele-empty"><CalendarDays/><b>جلسه‌ای برنامه‌ریزی نشده است</b><span>برای شروع، یک مشاوره آنلاین رزرو کنید.</span></div>}
      <div className="tele-section-title tele-history-title"><div><h2>تاریخچه جلسات</h2><p>سوابق مشاوره‌های قبلی</p></div></div>
      {history.length ? history.map(s=><div className="tele-history-row" key={s.id}><span className="tele-history-icon"><Headphones size={17}/></span><div><b>{role==='doctor'?s.patientName:s.doctorName}</b><small>{fmtDate(s.date)} · {s.time}</small></div><span className={`tele-status ${s.status}`}>{statusLabels[s.status]}</span></div>) : <p className="tele-muted">هنوز سابقه‌ای ثبت نشده است.</p>}
    </div><aside className="tele-aside"><div className="tele-aside-icon"><ShieldCheck size={23}/></div><h3>پیش از شروع جلسه</h3><ul><li>اتصال اینترنت و شارژ دستگاه را بررسی کنید.</li><li>در محیطی آرام و خصوصی قرار بگیرید.</li><li>فهرست داروها و مدارک مرتبط را آماده کنید.</li><li>در صورت فوریت پزشکی، با خدمات اورژانس تماس بگیرید.</li></ul><div className="tele-aside-note"><ShieldCheck size={15}/>این نسخه نمایشی تماس واقعی برقرار نمی‌کند.</div></aside></section>
    {active && <div className="modal-backdrop tele-room-backdrop"><section className="tele-room"><header><div><span className="tele-live-dot"/><b>اتاق مشاوره آنلاین</b><small>{active.doctorName} · {active.patientName}</small></div><button className="icon-btn" onClick={()=>setActiveId(null)}><X/></button></header><div className="tele-room-grid"><div className="tele-video-area"><div className="tele-video-placeholder"><div className="tele-avatar"><UserRound size={42}/></div><b>{role==='doctor'?active.patientName:active.doctorName}</b><span>پیش‌نمایش تماس تصویری</span><small>اتصال زنده در نسخه نمایشی فعال نیست</small></div><div className="tele-video-tools"><button className={!muted?'tool-active':''} onClick={()=>setMuted(v=>!v)}>{muted?<MicOff/>:<Mic/>}</button><button className={camera?'tool-active':''} onClick={()=>setCamera(v=>!v)}>{camera?<Video/>:<VideoOff/>}</button><button className="hangup" onClick={finish}><Phone/></button></div></div><div className="tele-chat"><div className="tele-chat-head"><MessageCircle size={16}/>گفت‌وگوی جلسه</div><div className="tele-chat-messages">{(active.messages||[]).map(m=><div className={`tele-bubble ${m.sender===role?'mine':''}`} key={m.id}><small>{m.senderName}</small><p>{m.text}</p></div>)}{!active.messages?.length&&<div className="tele-chat-empty">پیامی ثبت نشده است. می‌توانید گفت‌وگو را آغاز کنید.</div>}</div><form onSubmit={sendMessage}><input value={message} onChange={e=>setMessage(e.target.value)} placeholder="پیام خود را بنویسید..."/><button aria-label="ارسال"><Send size={16}/></button></form></div></div><div className="tele-notes"><label><ClipboardList size={15}/> خلاصه جلسه و یادداشت پزشک</label><textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="خلاصه ویزیت، توصیه‌ها و پیگیری‌ها..."/></div><footer><span><ShieldCheck size={14}/>یادداشت‌ها در همین مرورگر ذخیره می‌شوند.</span><button className="btn btn-primary" onClick={finish}>پایان جلسه و ذخیره خلاصه</button></footer></section></div>}
    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><section className="modal tele-book-modal"><div className="modal-head"><div><h2>رزرو مشاوره آنلاین</h2><p>اطلاعات جلسه را وارد کنید.</p></div><button className="icon-btn" onClick={()=>setModal(false)}><X/></button></div><form className="booking-form" onSubmit={createSession}><label>نام پزشک<input required value={form.doctorName} onChange={e=>setForm({...form,doctorName:e.target.value})}/></label><label>تخصص<input required value={form.specialty} onChange={e=>setForm({...form,specialty:e.target.value})}/></label><label>تاریخ جلسه<input required type="date" min={new Date().toISOString().slice(0,10)} value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>ساعت جلسه<input required type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></label><label>مدت جلسه<select value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}><option value="15">۱۵ دقیقه</option><option value="20">۲۰ دقیقه</option><option value="30">۳۰ دقیقه</option><option value="45">۴۵ دقیقه</option></select></label><label>نوع تماس<select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="video">تصویری</option><option value="audio">صوتی</option></select></label><label className="full">علت مراجعه<input required value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} placeholder="شرح کوتاه درخواست مشاوره"/></label><div className="full form-actions"><button type="button" className="btn btn-ghost" onClick={()=>setModal(false)}>انصراف</button><button className="btn btn-primary">ثبت جلسه</button></div></form></section></div>}
    {notice&&<div className="toast"><span><CheckCircle2 size={17}/></span><div><b>{notice}</b><small>Ashkan Med · Telemedicine</small></div></div>}
  </main>;
}
