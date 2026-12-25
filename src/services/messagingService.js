import { storage } from '../utils/storage';

const KEY = 'ashkan-med-messages-v1';
const seed = [
  { id: 'm-1001', threadId: 't-1', from: 'دکتر نیما فرهمند', role: 'doctor', subject: 'پیگیری بعد از ویزیت', body: 'سلام. لطفاً نتیجه آزمایش را در پرونده خود بارگذاری کنید تا بررسی کنم.', date: 'امروز، ۱۰:۲۰', unread: true, category: 'پزشک', messages: [{ id: 'x1', from: 'دکتر نیما فرهمند', body: 'سلام. لطفاً نتیجه آزمایش را در پرونده خود بارگذاری کنید تا بررسی کنم.', date: '۱۰:۲۰' }] },
  { id: 'm-1002', threadId: 't-2', from: 'پشتیبانی Ashkan Med', role: 'support', subject: 'راهنمای رزرو نوبت', body: 'در صورت نیاز به تغییر نوبت، از بخش نوبت‌های من اقدام کنید.', date: 'دیروز، ۱۶:۴۵', unread: false, category: 'پشتیبانی', messages: [{ id: 'x2', from: 'پشتیبانی Ashkan Med', body: 'در صورت نیاز به تغییر نوبت، از بخش نوبت‌های من اقدام کنید.', date: '۱۶:۴۵' }] },
  { id: 'm-1003', threadId: 't-3', from: 'سیستم Ashkan Med', role: 'system', subject: 'یادآوری نوبت', body: 'برای نوبت آینده خود، جزئیات زمان و محل مراجعه را بررسی کنید.', date: '۲ روز پیش', unread: false, category: 'نوبت', messages: [{ id: 'x3', from: 'سیستم Ashkan Med', body: 'برای نوبت آینده خود، جزئیات زمان و محل مراجعه را بررسی کنید.', date: '۲ روز پیش' }] }
];
const clone = (value) => JSON.parse(JSON.stringify(value));
function all() { return storage.get(KEY, null) ?? (storage.set(KEY, seed), clone(seed)); }
export const messagingService = {
  list() { return clone(all()); },
  unreadCount() { return all().filter((item) => item.unread).length; },
  markAllRead() { const items = all().map((item) => ({ ...item, unread: false })); storage.set(KEY, items); return clone(items); },
  markRead(id) { const items = all().map((item) => item.id === id ? { ...item, unread: false } : item); storage.set(KEY, items); return clone(items); },
  reply(id, body, sender = 'شما') {
    const clean = String(body ?? '').trim();
    if (!clean) throw new Error('متن پیام نمی‌تواند خالی باشد.');
    const items = all().map((item) => item.id !== id ? item : { ...item, unread: false, messages: [...item.messages, { id: `x-${Date.now()}`, from: sender, body: clean, date: new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' }).format(new Date()) }] });
    storage.set(KEY, items); return clone(items);
  },
  create({ subject, body, category = 'پشتیبانی' }) {
    if (!String(subject).trim() || !String(body).trim()) throw new Error('موضوع و متن پیام الزامی است.');
    const id = `m-${Date.now()}`;
    const item = { id, threadId: id, from: 'پشتیبانی Ashkan Med', role: 'support', subject: String(subject).trim(), body: String(body).trim(), date: 'هم‌اکنون', unread: false, category, messages: [{ id: `x-${Date.now()}`, from: 'شما', body: String(body).trim(), date: 'هم‌اکنون' }] };
    const items = [item, ...all()]; storage.set(KEY, items); return clone(items);
  }
};
