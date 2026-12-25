import { storage } from '../utils/storage.js';

const KEY = 'ashkan-med-clinic-resources-v1';
const seed = [
  { id: 'room-101', clinicId: 'cl-101', name: 'اتاق معاینه ۱', type: 'معاینه عمومی', capacity: 1, equipment: ['تخت معاینه', 'فشارسنج'], status: 'active' },
  { id: 'room-102', clinicId: 'cl-101', name: 'اتاق قلب', type: 'معاینه تخصصی', capacity: 1, equipment: ['نوار قلب', 'اکسی‌متر'], status: 'active' },
  { id: 'room-201', clinicId: 'cl-102', name: 'اتاق معاینه A', type: 'معاینه عمومی', capacity: 1, equipment: ['تخت معاینه'], status: 'active' },
];
const copy = (value) => JSON.parse(JSON.stringify(value));
const read = () => { const value = storage.get(KEY, null); if (Array.isArray(value)) return value; storage.set(KEY, seed); return copy(seed); };
const clean = (value, label) => { const result = String(value ?? '').trim(); if (!result) throw new Error(`${label} الزامی است.`); return result; };
const readBookings = () => storage.get(`${KEY}-bookings`, []);
const activeBooking = (item) => item.status !== 'cancelled';
export const resourceService = {
  list(clinicId) { return copy(read().filter((room) => !clinicId || room.clinicId === clinicId)); },
  save(input) {
    const name = clean(input.name, 'نام اتاق'); const clinicId = clean(input.clinicId, 'کلینیک'); const type = clean(input.type, 'نوع اتاق');
    const items = read(); const record = { id: input.id || `room-${Date.now()}`, clinicId, name, type, capacity: Math.max(1, Number(input.capacity) || 1), equipment: Array.isArray(input.equipment) ? input.equipment : String(input.equipment || '').split(/[,،]/).map((x) => x.trim()).filter(Boolean), status: input.status === 'inactive' ? 'inactive' : 'active' };
    const exists = items.some((item) => item.id === record.id); storage.set(KEY, exists ? items.map((item) => item.id === record.id ? record : item) : [record, ...items]); return copy(record);
  },
  remove(id) { if (readBookings().some((booking) => booking.roomId === id && activeBooking(booking))) throw new Error('این اتاق رزرو فعال دارد؛ ابتدا رزروهای آن را آزاد کنید.'); const next = read().filter((room) => room.id !== id); storage.set(KEY, next); return copy(next); },
  bookings() { return copy(readBookings()); },
  reserve({ roomId, clinicId, appointmentId = '', date, time, doctor = '', patient = '' }) {
    if (![roomId, clinicId, date, time].every(Boolean)) throw new Error('اتاق، کلینیک، تاریخ و ساعت الزامی است.');
    const room = read().find((item) => item.id === roomId && item.clinicId === clinicId && item.status === 'active'); if (!room) throw new Error('اتاق فعال معتبری در این کلینیک پیدا نشد.');
    const bookings = readBookings(); const conflict = bookings.some((item) => item.roomId === roomId && item.date === date && item.time === time && activeBooking(item) && (!appointmentId || item.appointmentId !== appointmentId));
    if (conflict) throw new Error('این اتاق در تاریخ و ساعت انتخاب‌شده قبلاً تخصیص یافته است.');
    const existing = bookings.find((item) => appointmentId && item.appointmentId === appointmentId); const record = { id: existing?.id || `rb-${Date.now()}`, roomId, clinicId, appointmentId, date, time, doctor, patient, status: 'reserved' };
    storage.set(`${KEY}-bookings`, existing ? bookings.map((item) => item.id === existing.id ? record : item) : [record, ...bookings]); return copy(record);
  },
  release(bookingId) { const bookings = readBookings(); if (!bookings.some((item) => item.id === bookingId)) throw new Error('تخصیص موردنظر پیدا نشد.'); const next = bookings.map((item) => item.id === bookingId ? { ...item, status: 'cancelled' } : item); storage.set(`${KEY}-bookings`, next); return copy(next.find((item) => item.id === bookingId)); },
};
