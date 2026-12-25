import { storage } from '../utils/storage.js';
import { auditService } from './auditService.js';

const KEY = 'support-tickets';
const STATUSES = ['جدید', 'در حال بررسی', 'در انتظار پاسخ بیمار', 'پاسخ داده‌شده', 'بسته‌شده'];
const PRIORITIES = ['عادی', 'مهم', 'فوری'];
const CATEGORIES = ['نوبت‌دهی', 'پزشک و خدمات درمانی', 'پرداخت و امور مالی', 'بیمه', 'مشکل فنی', 'شکایت', 'سایر'];
const seed = [
  { id: 'SUP-1001', subject: 'پیگیری نوبت ثبت‌شده', category: 'نوبت‌دهی', priority: 'عادی', status: 'پاسخ داده‌شده', patientId: 'demo-patient', patientName: 'کاربر آزمایشی', branchId: 'cl-101', assignedTo: 'پذیرش', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), messages: [{ id: 'msg-1', senderId: 'demo-patient', senderName: 'کاربر آزمایشی', senderRole: 'patient', body: 'لطفاً وضعیت نوبت من را بررسی کنید.', createdAt: new Date().toISOString() }, { id: 'msg-2', senderId: 'demo-staff', senderName: 'پشتیبانی', senderRole: 'staff', body: 'درخواست شما بررسی شد. نوبت در انتظار تأیید پزشک است.', createdAt: new Date().toISOString() }], rating: null },
];
const clone = (value) => JSON.parse(JSON.stringify(value));
const read = () => {
  const value = storage.get(KEY, null);
  if (Array.isArray(value)) return value;
  storage.set(KEY, seed);
  return clone(seed);
};
const currentUser = () => storage.get('session', null);
const required = (value, label) => {
  const text = String(value ?? '').trim();
  if (!text) throw new Error(`${label} الزامی است.`);
  return text;
};
const canSee = (ticket, user) => user?.role === 'admin' || user?.role === 'staff' || ticket.patientId === user?.id;
export const supportService = {
  statuses: () => [...STATUSES],
  priorities: () => [...PRIORITIES],
  categories: () => [...CATEGORIES],
  list(filters = {}) {
    const user = filters.user || currentUser();
    return clone(read().filter((ticket) =>
      canSee(ticket, user) &&
      (!filters.status || filters.status === 'all' || ticket.status === filters.status) &&
      (!filters.category || filters.category === 'all' || ticket.category === filters.category) &&
      (!filters.priority || filters.priority === 'all' || ticket.priority === filters.priority) &&
      (!filters.query || `${ticket.id} ${ticket.subject} ${ticket.patientName} ${ticket.category}`.toLowerCase().includes(filters.query.toLowerCase()))
    ).sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
  },
  get(id) {
    const user = currentUser();
    const ticket = read().find((item) => item.id === id);
    if (!ticket || !canSee(ticket, user)) return null;
    return clone(ticket);
  },
  create(input) {
    const user = currentUser();
    if (!user) throw new Error('برای ثبت درخواست ابتدا وارد حساب شوید.');
    const subject = required(input.subject, 'موضوع');
    const body = required(input.body, 'شرح درخواست');
    const tickets = read();
    const ticket = {
      id: `SUP-${Date.now().toString().slice(-8)}`,
      subject, body: undefined,
      category: CATEGORIES.includes(input.category) ? input.category : 'سایر',
      priority: PRIORITIES.includes(input.priority) ? input.priority : 'عادی',
      status: 'جدید',
      patientId: user.id, patientName: user.name || user.email,
      branchId: input.branchId || '',
      assignedTo: '',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      messages: [{ id: `msg-${Date.now()}`, senderId: user.id, senderName: user.name || user.email, senderRole: user.role, body, createdAt: new Date().toISOString() }],
      rating: null,
    };
    storage.set(KEY, [ticket, ...tickets]);
    auditService.record({ action: 'create', module: 'support', entityType: 'ticket', entityId: ticket.id, description: 'ثبت درخواست پشتیبانی' });
    return clone(ticket);
  },
  reply(id, body) {
    const user = currentUser();
    if (!user) throw new Error('ابتدا وارد حساب شوید.');
    const text = required(body, 'متن پیام');
    const tickets = read();
    const ticket = tickets.find((item) => item.id === id);
    if (!ticket || !canSee(ticket, user)) throw new Error('درخواست پیدا نشد یا دسترسی ندارید.');
    if (ticket.status === 'بسته‌شده') throw new Error('این درخواست بسته شده است.');
    const message = { id: `msg-${Date.now()}`, senderId: user.id, senderName: user.name || user.email, senderRole: user.role, body: text, createdAt: new Date().toISOString() };
    const next = { ...ticket, messages: [...ticket.messages, message], status: user.role === 'patient' ? 'جدید' : 'پاسخ داده‌شده', updatedAt: new Date().toISOString() };
    storage.set(KEY, tickets.map((item) => item.id === id ? next : item));
    auditService.record({ action: 'create', module: 'support', entityType: 'message', entityId: id, description: 'ثبت پیام در درخواست پشتیبانی' });
    return clone(next);
  },
  update(id, changes) {
    const user = currentUser();
    if (!['admin','staff'].includes(user?.role)) throw new Error('فقط پشتیبانی مجاز به تغییر وضعیت درخواست است.');
    const tickets = read();
    const ticket = tickets.find((item) => item.id === id);
    if (!ticket) throw new Error('درخواست پیدا نشد.');
    const next = {
      ...ticket,
      status: STATUSES.includes(changes.status) ? changes.status : ticket.status,
      priority: PRIORITIES.includes(changes.priority) ? changes.priority : ticket.priority,
      assignedTo: String(changes.assignedTo ?? ticket.assignedTo).trim(),
      updatedAt: new Date().toISOString(),
    };
    storage.set(KEY, tickets.map((item) => item.id === id ? next : item));
    auditService.record({ action: 'update', module: 'support', entityType: 'ticket', entityId: id, description: 'به‌روزرسانی وضعیت درخواست پشتیبانی', before: { status: ticket.status }, after: { status: next.status } });
    return clone(next);
  },
  rate(id, score, comment = '') {
    const user = currentUser();
    const tickets = read();
    const ticket = tickets.find((item) => item.id === id);
    if (!ticket || ticket.patientId !== user?.id) throw new Error('فقط ثبت‌کننده درخواست می‌تواند بازخورد بدهد.');
    if (ticket.status !== 'بسته‌شده') throw new Error('پس از بسته‌شدن درخواست می‌توانید امتیاز ثبت کنید.');
    const rating = { score: Math.min(5, Math.max(1, Number(score) || 5)), comment: String(comment).trim(), createdAt: new Date().toISOString() };
    const next = { ...ticket, rating, updatedAt: new Date().toISOString() };
    storage.set(KEY, tickets.map((item) => item.id === id ? next : item));
    return clone(next);
  },
};
