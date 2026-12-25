import test from 'node:test';
import assert from 'node:assert/strict';
const values = new Map();
globalThis.localStorage = {
  getItem(key) { return values.has(key) ? values.get(key) : null; },
  setItem(key, value) { values.set(key, String(value)); },
  removeItem(key) { values.delete(key); },
};
globalThis.window = { localStorage: globalThis.localStorage };
const { DEFAULT_SCHEDULE, generateScheduleSlots, saveDoctorSchedule, getScheduleForDate, addClosedDate } = await import('../src/services/doctorScheduleService.js');
const { createAppointment, isSlotAvailable } = await import('../src/services/appointmentService.js');

test('generates slots and excludes the configured break', () => {
  const slots = generateScheduleSlots({ ...DEFAULT_SCHEDULE, start: '09:00', end: '12:00', breakStart: '10:00', breakEnd: '10:30', duration: 30 });
  assert.deepEqual(slots, ['09:00', '09:30', '10:30', '11:00', '11:30']);
});
test('persists weekly days and returns no slots on non-working days', () => {
  values.clear();
  saveDoctorSchedule('دکتر برنامه', { ...DEFAULT_SCHEDULE, days: [6], start: '09:00', end: '10:00', breakStart: '', breakEnd: '' });
  assert.deepEqual(getScheduleForDate('دکتر برنامه', '2026-12-26').slots, ['09:00', '09:30']);
  assert.deepEqual(getScheduleForDate('دکتر برنامه', '2026-12-27').slots, []);
});
test('closed dates override weekly availability', () => {
  values.clear();
  saveDoctorSchedule('دکتر تعطیل', { ...DEFAULT_SCHEDULE, days: [6] });
  addClosedDate('دکتر تعطیل', '2026-12-26');
  assert.deepEqual(getScheduleForDate('دکتر تعطیل', '2026-12-26').slots, []);
});
test('allows only the configured capacity for a time slot', () => {
  values.clear();
  saveDoctorSchedule('دکتر ظرفیت', { ...DEFAULT_SCHEDULE, days: [6], start: '09:00', end: '10:00', breakStart: '', breakEnd: '', capacity: 2 });
  createAppointment({ name: 'بیمار اول', phone: '09120000000', doctor: 'دکتر ظرفیت', date: '2026-12-26', time: '09:00' });
  assert.equal(isSlotAvailable({ doctor: 'دکتر ظرفیت', date: '2026-12-26', time: '09:00' }), true);
  createAppointment({ name: 'بیمار دوم', phone: '09121111111', doctor: 'دکتر ظرفیت', date: '2026-12-26', time: '09:00' });
  assert.equal(isSlotAvailable({ doctor: 'دکتر ظرفیت', date: '2026-12-26', time: '09:00' }), false);
});
test('rejects invalid work ranges', () => {
  values.clear();
  assert.throws(() => saveDoctorSchedule('دکتر نامعتبر', { ...DEFAULT_SCHEDULE, start: '17:00', end: '09:00' }), /ساعت پایان/);
});
