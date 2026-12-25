import { storage } from '../utils/storage.js';

const KEY = 'doctor-schedules';
export const WEEKDAYS = [
  { value: 6, label: 'شنبه' }, { value: 0, label: 'یکشنبه' }, { value: 1, label: 'دوشنبه' },
  { value: 2, label: 'سه‌شنبه' }, { value: 3, label: 'چهارشنبه' }, { value: 4, label: 'پنجشنبه' }, { value: 5, label: 'جمعه' },
];
export const DEFAULT_SCHEDULE = {
  days: [6, 0, 1, 2, 3], start: '09:00', end: '17:00', breakStart: '13:00', breakEnd: '14:00',
  duration: 30, capacity: 1, closedDates: [],
};

export function listDoctorSchedules() { return storage.get(KEY, {}); }
export function getDoctorSchedule(doctor) { return listDoctorSchedules()[doctor] || { ...DEFAULT_SCHEDULE, days: [...DEFAULT_SCHEDULE.days], closedDates: [] }; }
export function saveDoctorSchedule(doctor, schedule) {
  if (!doctor?.trim()) throw new Error('نام پزشک الزامی است.');
  if (!schedule.days.length) throw new Error('حداقل یک روز کاری انتخاب کنید.');
  if (schedule.start >= schedule.end) throw new Error('ساعت پایان باید بعد از ساعت شروع باشد.');
  if (schedule.breakStart && schedule.breakEnd && schedule.breakStart >= schedule.breakEnd) throw new Error('پایان زمان استراحت باید بعد از شروع آن باشد.');
  const all = listDoctorSchedules();
  const normalized = { ...schedule, days: [...new Set(schedule.days.map(Number))], duration: Number(schedule.duration), capacity: Number(schedule.capacity), closedDates: [...new Set(schedule.closedDates || [])] };
  storage.set(KEY, { ...all, [doctor]: normalized });
  return normalized;
}
function minutes(value) { const [h, m] = value.split(':').map(Number); return h * 60 + m; }
function clock(value) { return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`; }
export function generateScheduleSlots(schedule) {
  if (!schedule || !Number(schedule.duration) || Number(schedule.duration) < 10) return [];
  const result = [];
  const start = minutes(schedule.start), end = minutes(schedule.end);
  const breakStart = schedule.breakStart ? minutes(schedule.breakStart) : -1;
  const breakEnd = schedule.breakEnd ? minutes(schedule.breakEnd) : -1;
  for (let cursor = start; cursor + Number(schedule.duration) <= end; cursor += Number(schedule.duration)) {
    if (breakStart >= 0 && cursor < breakEnd && cursor + Number(schedule.duration) > breakStart) continue;
    result.push(clock(cursor));
  }
  return result;
}
export function getScheduleForDate(doctor, date) {
  const schedule = getDoctorSchedule(doctor);
  const day = new Date(`${date}T12:00:00`).getDay();
  if (schedule.closedDates.includes(date) || !schedule.days.includes(day)) return { ...schedule, slots: [] };
  return { ...schedule, slots: generateScheduleSlots(schedule) };
}
export function addClosedDate(doctor, date) {
  if (!date) return getDoctorSchedule(doctor);
  const schedule = getDoctorSchedule(doctor);
  return saveDoctorSchedule(doctor, { ...schedule, closedDates: [...schedule.closedDates, date] });
}
export function removeClosedDate(doctor, date) {
  const schedule = getDoctorSchedule(doctor);
  return saveDoctorSchedule(doctor, { ...schedule, closedDates: schedule.closedDates.filter(item => item !== date) });
}
