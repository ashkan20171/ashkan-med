import { useMemo, useState } from 'react';
import { LifeBuoy, MessageCircle, Plus, Search, Send, ShieldCheck, Star, X } from 'lucide-react';
import { supportService } from '../services/supportService.js';

export default function SupportPage({ navigate }) {
  const [user] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ashkan-med:session') || 'null'); } catch { return null; }
  });
  const isStaff = ['admin','staff'].includes(user?.role);
  const [tickets, setTickets] = useState(() => supportService.list());
  const [selectedId, setSelectedId] = useState(tickets[0]?.id || '');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [draft, setDraft] = useState({ subject: '', category: 'نوبت‌دهی', priority: 'عادی', body: '' });
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [rating, setRating] = useState({ score: 5, comment: '' });
  const refresh = (id = selectedId) => { const next = supportService.list(); setTickets(next); setSelectedId(id && next.some((t) => t.id === id) ? id : next[0]?.id || ''); };
  const filtered = useMemo(() => tickets.filter((t) => (status === 'all' || t.status === status) && (category === 'all' || t.category === category) && `${t.id} ${t.subject} ${t.patientName}`.toLowerCase().includes(query.toLowerCase())), [tickets,status,category,query]);
  const selected = filtered.find((t) => t.id === selectedId) || tickets.find((t) => t.id === selectedId);
  const create = (e) => { e.preventDefault(); try { const ticket = supportService.create(draft); refresh(ticket.id); setShowCreate(false); setDraft({ subject:'',category:'نوبت‌دهی',priority:'عادی',body:'' }); setNotice('درخواست شما ثبت شد.'); setError(''); } catch (err) { setError(err.message); } };
  const sendReply = (e) => { e.preventDefault(); try { supportService.reply(selectedId,reply); refresh(selectedId); setReply(''); setError(''); setNotice('پیام ارسال شد.'); } catch (err) { setError(err.message); } };
  const update = (changes) => { try { supportService.update(selectedId,changes); refresh(selectedId); setError(''); setNotice('درخواست به‌روزرسانی شد.'); } catch (err) { setError(err.message); } };
  const submitRating = () => { try { supportService.rate(selectedId,rating.score,rating.comment); refresh(selectedId); setNotice('از بازخورد شما متشکریم.'); setError(''); } catch (err) { setError(err.message); } };
  const formatDate = (value) => new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));
  const stats = [{label:'کل درخواست‌ها',value:tickets.length},{label:'جدید',value:tickets.filter((t)=>t.status==='جدید').length},{label:'در حال بررسی',value:tickets.filter((t)=>t.status==='در حال بررسی').length},{label:'بسته‌شده',value:tickets.filter((t)=>t.status==='بسته‌شده').length}];
  return <main className="system-page" dir="rtl">
    <header className="system-topbar"><button className="btn btn-ghost small" onClick={()=>navigate(isStaff?'/admin':'/patient')}>بازگشت به پنل</button><div className="clinic-top-title"><LifeBuoy size={21}/><strong>پشتیبانی و درخواست‌ها</strong></div><span className="muted">Ashkan Med</span></header>
    <section className="clinic-content">
      <div className="clinic-heading"><div><span className="eyebrow">CUSTOMER SUPPORT CENTER</span><h1>{isStaff?'مرکز رسیدگی به درخواست‌ها':'درخواست‌ها و پشتیبانی من'}</h1><p>ثبت درخواست، پیگیری پاسخ‌ها و ارتباط با واحد پشتیبانی</p></div>{!isStaff && <button className="btn btn-primary" onClick={()=>setShowCreate(true)}><Plus size={17}/> درخواست جدید</button>}</div>
      <div className="clinic-stats">{stats.map((s)=><article className="clinic-stat" key={s.label}><span><MessageCircle size={19}/></span><div><strong>{s.value.toLocaleString('fa-IR')}</strong><small>{s.label}</small></div></article>)}</div>
      {notice && <div className="clinic-notice" role="status">{notice}<button onClick={()=>setNotice('')} aria-label="بستن"><X size={15}/></button></div>}
      {error && <div className="clinic-error" role="alert">{error}</div>}
      <div className="support-layout">
        <aside className="support-sidebar">
          <div className="support-filters"><label className="clinic-search"><Search size={16}/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="جستجوی درخواست..."/></label><select value={status} onChange={(e)=>setStatus(e.target.value)}><option value="all">همه وضعیت‌ها</option>{supportService.statuses().map((s)=><option key={s}>{s}</option>)}</select><select value={category} onChange={(e)=>setCategory(e.target.value)}><option value="all">همه دسته‌ها</option>{supportService.categories().map((c)=><option key={c}>{c}</option>)}</select></div>
          <div className="support-ticket-list">{filtered.map((ticket)=><button className={`support-ticket-item ${selectedId===ticket.id?'selected':''}`} key={ticket.id} onClick={()=>setSelectedId(ticket.id)}><div><strong>{ticket.subject}</strong><span className={`support-status ${ticket.status==='بسته‌شده'?'closed':ticket.status==='جدید'?'new':''}`}>{ticket.status}</span></div><small>{ticket.id} · {isStaff?ticket.patientName:ticket.category}</small><small>{formatDate(ticket.updatedAt)}</small></button>)}{!filtered.length&&<div className="clinic-empty"><MessageCircle size={25}/><strong>درخواستی پیدا نشد.</strong></div>}</div>
        </aside>
        <section className="support-thread">
          {selected ? <>
            <div className="support-thread-head"><div><span className="eyebrow">{selected.id}</span><h2>{selected.subject}</h2><p>{selected.category} · اولویت {selected.priority} · {formatDate(selected.createdAt)}</p>{isStaff&&<small>ثبت‌کننده: {selected.patientName}</small>}</div>{isStaff&&<ShieldCheck size={23}/>}</div>
            {isStaff&&<div className="support-management"><label>وضعیت<select value={selected.status} onChange={(e)=>update({status:e.target.value})}>{supportService.statuses().map((s)=><option key={s}>{s}</option>)}</select></label><label>اولویت<select value={selected.priority} onChange={(e)=>update({priority:e.target.value})}>{supportService.priorities().map((p)=><option key={p}>{p}</option>)}</select></label><label>مسئول رسیدگی<input value={selected.assignedTo||''} onChange={(e)=>update({assignedTo:e.target.value})} placeholder="نام کارشناس"/></label></div>}
            <div className="support-messages">{selected.messages.map((message)=><article className={`support-message ${message.senderRole==='patient'?'mine':''}`} key={message.id}><div><strong>{message.senderName}</strong><small>{formatDate(message.createdAt)}</small></div><p>{message.body}</p></article>)}</div>
            {selected.status==='بسته‌شده' ? <div className="support-closed"><ShieldCheck size={18}/> این درخواست بسته شده است.</div> : <form className="support-reply" onSubmit={sendReply}><textarea required rows="3" value={reply} onChange={(e)=>setReply(e.target.value)} placeholder="پاسخ خود را بنویسید..."/><button className="btn btn-primary"><Send size={16}/> ارسال پیام</button></form>}
            {!isStaff&&selected.status==='بسته‌شده'&&!selected.rating&&<div className="support-rating"><strong>از رسیدگی به درخواست خود راضی بودید؟</strong><div className="support-stars">{[1,2,3,4,5].map((n)=><button type="button" key={n} className={n<=rating.score?'active':''} onClick={()=>setRating({...rating,score:n})} aria-label={`${n} ستاره`}><Star size={21} fill="currentColor"/></button>)}</div><textarea rows="2" value={rating.comment} onChange={(e)=>setRating({...rating,comment:e.target.value})} placeholder="نظر شما (اختیاری)"/><button className="btn btn-primary small" onClick={submitRating}>ثبت بازخورد</button></div>}
            {selected.rating&&<div className="support-closed">امتیاز ثبت‌شده: {selected.rating.score} از ۵ · {selected.rating.comment}</div>}
          </> : <div className="clinic-empty"><LifeBuoy size={32}/><strong>برای مشاهده جزئیات، یک درخواست را انتخاب کنید.</strong></div>}
        </section>
      </div>
    </section>
    {showCreate&&<div className="clinic-overlay"><form className="clinic-modal" onSubmit={create}><div className="clinic-modal-head"><div><h2>ثبت درخواست جدید</h2><p>موضوع و شرح درخواست خود را وارد کنید.</p></div><button type="button" className="icon-btn" onClick={()=>setShowCreate(false)}><X/></button></div><div className="clinic-form-grid"><label>موضوع *<input required value={draft.subject} onChange={(e)=>setDraft({...draft,subject:e.target.value})}/></label><label>دسته‌بندی<select value={draft.category} onChange={(e)=>setDraft({...draft,category:e.target.value})}>{supportService.categories().map((c)=><option key={c}>{c}</option>)}</select></label><label>اولویت<select value={draft.priority} onChange={(e)=>setDraft({...draft,priority:e.target.value})}>{supportService.priorities().map((p)=><option key={p}>{p}</option>)}</select></label><label className="wide">شرح درخواست *<textarea required rows="5" value={draft.body} onChange={(e)=>setDraft({...draft,body:e.target.value})}/></label></div><div className="clinic-modal-actions"><button type="button" className="btn btn-ghost" onClick={()=>setShowCreate(false)}>انصراف</button><button className="btn btn-primary">ثبت درخواست</button></div></form></div>}
  </main>;
}
