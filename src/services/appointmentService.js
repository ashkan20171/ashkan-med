import { auditService } from './auditService.js';
import { getScheduleForDate } from './doctorScheduleService.js';
const STORAGE_KEY = 'ashkan-med-appointments';
const ACTIVE_STATUSES = new Set(['در انتظار تأیید', 'تأیید شده', 'انجام شده']);

export class AppointmentConflictError extends Error {
  constructor(message = 'این زمان قبلاً برای پزشک انتخاب‌شده رزرو شده است.') {
    super(message);
    this.name = 'AppointmentConflictError';
  }
}

export function getAppointments() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function isSlotAvailable({ doctor, date, time, excludeId }) {
  if (!doctor || !date || !time) return false;
  const schedule = getScheduleForDate(doctor, date);
  if (!schedule.slots.includes(time)) return false;
  const occupied = getAppointments().filter(item =>
    item.id !== excludeId && item.doctor === doctor && item.date === date &&
    item.time === time && ACTIVE_STATUSES.has(item.status)
  ).length;
  return occupied < Math.max(1, Number(schedule.capacity) || 1);
}

export function getAvailableSlots({ doctor, date, slots }) {
  const schedule = getScheduleForDate(doctor, date);
  const candidates = slots || schedule.slots;
  return candidates.filter(time => isSlotAvailable({ doctor, date, time }));
}

function persist(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  return items;
}

function makeId() {
  return `AM-${Date.now().toString().slice(-7)}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
}

export function createAppointment(data) {
  if (!isSlotAvailable(data)) throw new AppointmentConflictError();
  const appointments = getAppointments();
  const appointment = {
    ...data,
    id: makeId(),
    status: data.status || 'در انتظار تأیید',
    visitType: data.visitType || 'حضوری',
    createdAt: new Date().toISOString(),
  };
  persist([appointment, ...appointments]);
  auditService.record({ action: 'create', module: 'appointments', entityType: 'appointment', entityId: appointment.id, description: 'ثبت نوبت جدید', after: { status: appointment.status, date: appointment.date, time: appointment.time, doctor: appointment.doctor } });
  return appointment;
}

export function updateAppointment(id, changes) {
  const appointments = getAppointments();
  const current = appointments.find(item => item.id === id);
  if (!current) throw new Error('نوبت موردنظر پیدا نشد.');
  const next = { ...current, ...changes };
  if (changes.date || changes.time || changes.doctor) {
    if (!isSlotAvailable({ doctor: next.doctor, date: next.date, time: next.time, excludeId: id })) {
      throw new AppointmentConflictError('زمان جدید در دسترس نیست؛ لطفاً زمان دیگری انتخاب کنید.');
    }
  }
  next.updatedAt = new Date().toISOString();
  persist(appointments.map(item => item.id === id ? next : item));
  auditService.record({ action: 'update', module: 'appointments', entityType: 'appointment', entityId: id, description: 'ویرایش اطلاعات نوبت', before: current, after: next });
  return next;
}

export function cancelAppointment(id, reason = '') {
  return updateAppointment(id, { status: 'لغو شده', cancellationReason: reason });
}

export function rescheduleAppointment(id, date, time) {
  return updateAppointment(id, { date, time, status: 'در انتظار تأیید' });
}

export function findAppointment(code, phone) {
  return getAppointments().find(item => item.id.toLowerCase() === code.trim().toLowerCase() && item.phone === phone.trim());
}
