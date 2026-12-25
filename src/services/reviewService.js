import { storage } from '../utils/storage';

const KEY = 'ashkan-med-reviews-v1';
const seed = [
  { id: 'rv-101', doctorId: 'dr-1', doctorName: 'دکتر سارا احمدی', patientName: 'مریم کاظمی', rating: 5, title: 'تجربه بسیار خوب', comment: 'پزشک باحوصله و دقیق بودند و روند درمان را کامل توضیح دادند.', createdAt: '2026-12-18T09:30:00.000Z', status: 'approved', verifiedVisit: true, reply: 'از اعتماد شما سپاسگزارم. سلامت باشید.' },
  { id: 'rv-102', doctorId: 'dr-1', doctorName: 'دکتر سارا احمدی', patientName: 'علی رضایی', rating: 4, title: 'ویزیت منظم', comment: 'زمان‌بندی مناسب بود و برخورد پرسنل هم خوب بود.', createdAt: '2026-12-16T11:00:00.000Z', status: 'approved', verifiedVisit: true, reply: '' },
  { id: 'rv-103', doctorId: 'dr-2', doctorName: 'دکتر نیما فرهمند', patientName: 'نگار محمدی', rating: 3, title: 'قابل قبول', comment: 'تجربه کلی خوب بود اما زمان انتظار کمی طولانی شد.', createdAt: '2026-12-14T13:15:00.000Z', status: 'pending', verifiedVisit: true, reply: '' }
];
const clone = (value) => JSON.parse(JSON.stringify(value));
const read = () => { const current = storage.get(KEY, null); if (current) return current; storage.set(KEY, seed); return clone(seed); };
const required = (value, label) => { const result = String(value ?? '').trim(); if (!result) throw new Error(`${label} الزامی است.`); return result; };
export const reviewService = {
  list({ status = 'approved', doctorId = '', minRating = 0 } = {}) { return clone(read().filter((r) => (status === 'all' || r.status === status) && (!doctorId || r.doctorId === doctorId) && r.rating >= minRating).sort((a,b) => b.createdAt.localeCompare(a.createdAt))); },
  summary(doctorId) { const rows = read().filter((r) => r.doctorId === doctorId && r.status === 'approved'); return { count: rows.length, average: rows.length ? rows.reduce((sum,r) => sum + r.rating, 0) / rows.length : 0, distribution: [5,4,3,2,1].map((rating) => ({ rating, count: rows.filter((r) => r.rating === rating).length })) }; },
  create(input) { const patientName = required(input.patientName, 'نام بیمار'); const doctorName = required(input.doctorName, 'نام پزشک'); const comment = required(input.comment, 'متن نظر'); const rating = Number(input.rating); if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error('امتیاز باید بین ۱ تا ۵ باشد.'); if (comment.length < 12 || comment.length > 1200) throw new Error('متن نظر باید بین ۱۲ تا ۱۲۰۰ نویسه باشد.'); const rows = read(); const record = { id: `rv-${Date.now()}`, doctorId: required(input.doctorId, 'پزشک'), doctorName, patientName, rating, title: String(input.title || 'نظر بیمار').trim(), comment, createdAt: new Date().toISOString(), status: 'pending', verifiedVisit: Boolean(input.verifiedVisit), reply: '' }; storage.set(KEY, [record, ...rows]); return clone(record); },
  moderate(id, status) { if (!['approved','rejected','pending'].includes(status)) throw new Error('وضعیت نامعتبر است.'); const rows = read().map((r) => r.id === id ? { ...r, status } : r); storage.set(KEY, rows); return clone(rows.find((r) => r.id === id) || null); },
  reply(id, message) { const text = required(message, 'پاسخ'); if (text.length > 800) throw new Error('پاسخ بیش از حد طولانی است.'); const rows = read().map((r) => r.id === id ? { ...r, reply: text } : r); storage.set(KEY, rows); return clone(rows.find((r) => r.id === id) || null); }
};
