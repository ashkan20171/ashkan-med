import { useMemo, useState } from 'react';
import { ArrowRight, Bell, CheckCheck, Headphones, Mail, MessageCircle, Plus, Search, Send, ShieldCheck, X } from 'lucide-react';
import { messagingService } from '../services/messagingService';

export default function MessagingPage({ navigate }) {
  const [threads, setThreads] = useState(() => messagingService.list());
  const [activeId, setActiveId] = useState(threads[0]?.id ?? null);
  const [query, setQuery] = useState('');
  const [reply, setReply] = useState('');
  const [showCompose, setShowCompose] = useState(false);
  const [compose, setCompose] = useState({ subject: '', body: '' });
  const [notice, setNotice] = useState('');
  const active = threads.find((item) => item.id === activeId);
  const filtered = useMemo(() => threads.filter((item) => `${item.subject} ${item.from} ${item.body} ${item.category}`.toLowerCase().includes(query.toLowerCase())), [threads, query]);
  const refresh = (items) => { setThreads(items); if (!items.some((item) => item.id === activeId)) setActiveId(items[0]?.id ?? null); };
  const openThread = (id) => { setActiveId(id); refresh(messagingService.markRead(id)); };
  const sendReply = (event) => { event.preventDefault(); try { refresh(messagingService.reply(activeId, reply)); setReply(''); setNotice('پیام شما در گفت‌وگوی آزمایشی ثبت شد.'); } catch (error) { setNotice(error.message); } };
  const sendNew = (event) => { event.preventDefault(); try { const items = messagingService.create(compose); refresh(items); setActiveId(items[0].id); setCompose({ subject: '', body: '' }); setShowCompose(false); setNotice('درخواست پشتیبانی آزمایشی ایجاد شد.'); } catch (error) { setNotice(error.message); } };
  const unread = threads.filter((item) => item.unread).length;
  return <main className="system-page messaging-page"><section className="messaging-shell">
    <header className="messaging-header"><a className="brand" href="#/"><span className="brand-mark">♥</span><span>Ashkan<span className="brand-light">Med</span><small>مرکز پیام‌ها و اعلان‌ها</small></span></a><button className="btn btn-ghost" onClick={() => navigate('/patient')}><ArrowRight size={16}/> بازگشت به پنل</button></header>
    <div className="messaging-hero"><div><span className="eyebrow">MESSAGES & NOTIFICATIONS</span><h1>پیام‌ها و اعلان‌ها</h1><p>گفت‌وگوها، یادآوری‌ها و پیام‌های پشتیبانی خود را یکجا مدیریت کنید.</p></div><div className="messaging-hero-icon"><MessageCircle size={36}/></div></div>
    <div className="messaging-notice"><ShieldCheck size={18}/><span><b>محیط نمایشی</b><small>پیام‌ها فقط در همین مرورگر ذخیره می‌شوند؛ ارسال پیامک، ایمیل و اعلان Push فعال نیست.</small></span></div>
    <div className="messaging-stats"><article><span><Mail/></span><small>کل گفتگوها</small><b>{threads.length}</b></article><article><span><Bell/></span><small>خوانده‌نشده</small><b>{unread}</b></article><article><span><Headphones/></span><small>درخواست پشتیبانی</small><b>{threads.filter((item) => item.category === 'پشتیبانی').length}</b></article></div>
    <div className="messaging-actions"><button className="btn btn-primary" onClick={() => {setShowCompose(true);setNotice('');}}><Plus size={16}/> پیام جدید</button><button className="btn btn-ghost" onClick={() => { const items = messagingService.markAllRead(); setThreads(items); setNotice('همه پیام‌ها خوانده‌شده علامت‌گذاری شدند.'); }}><CheckCheck size={16}/> خواندن همه</button></div>
    {notice && <div className="messaging-toast" role="status">{notice}</div>}
    <div className="messaging-layout"><aside className="message-list"><label className="message-search"><Search size={16}/><input placeholder="جستجو در پیام‌ها" value={query} onChange={(event) => setQuery(event.target.value)}/></label>{filtered.map((item) => <button key={item.id} className={`message-item ${activeId === item.id ? 'active' : ''}`} onClick={() => openThread(item.id)}><span className="message-avatar">{item.category === 'پشتیبانی' ? <Headphones size={18}/> : item.category === 'نوبت' ? <Bell size={18}/> : <MessageCircle size={18}/>}</span><span className="message-item-copy"><b>{item.from}</b><strong>{item.subject}</strong><small>{item.body}</small><em>{item.date}</em></span>{item.unread && <i className="unread-dot"/>}</button>)}{filtered.length === 0 && <div className="empty-state">پیامی پیدا نشد.</div>}</aside>
      <section className="message-conversation">{active ? <><div className="conversation-head"><div><span className="conversation-category">{active.category}</span><h2>{active.subject}</h2><small>گفت‌وگو با {active.from}</small></div><span className="conversation-status">{active.unread ? 'خوانده‌نشده' : 'در دسترس'}</span></div><div className="conversation-body">{active.messages.map((item) => <article key={item.id} className={`chat-bubble ${item.from === 'شما' ? 'mine' : ''}`}><b>{item.from}</b><p>{item.body}</p><small>{item.date}</small></article>)}</div><form className="reply-form" onSubmit={sendReply}><input value={reply} onChange={(event) => setReply(event.target.value)} placeholder="پاسخ خود را بنویسید…" aria-label="متن پاسخ"/><button className="btn btn-primary" type="submit"><Send size={16}/> ارسال</button></form></> : <div className="message-empty"><Mail size={34}/><h2>گفت‌وگویی انتخاب نشده</h2><p>برای مشاهده جزئیات، یکی از پیام‌ها را انتخاب کنید.</p></div>}</section></div>
    {showCompose && <div className="message-modal-backdrop" role="presentation" onClick={() => setShowCompose(false)}><form className="message-compose" onSubmit={sendNew} onClick={(event) => event.stopPropagation()}><div className="compose-head"><h2>درخواست جدید از پشتیبانی</h2><button type="button" className="record-delete" onClick={() => setShowCompose(false)} aria-label="بستن"><X size={17}/></button></div><label>موضوع<input required value={compose.subject} onChange={(event) => setCompose({ ...compose, subject: event.target.value })} placeholder="مثلاً راهنمای تغییر نوبت"/></label><label>متن پیام<textarea required rows="5" value={compose.body} onChange={(event) => setCompose({ ...compose, body: event.target.value })} placeholder="چطور می‌توانیم کمک کنیم؟"/></label><button className="btn btn-primary" type="submit"><Send size={16}/> ثبت درخواست</button></form></div>}
    <footer className="finance-footer"><ShieldCheck size={15}/> Ashkan Med · مرکز پیام‌رسانی نمایشی</footer>
  </section></main>;
}
