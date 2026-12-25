import test from 'node:test';
import assert from 'node:assert/strict';

const values = new Map();
globalThis.localStorage = {
  getItem(key) { return values.has(key) ? values.get(key) : null; },
  setItem(key, value) { values.set(key, String(value)); },
  removeItem(key) { values.delete(key); },
};
globalThis.window = { localStorage: globalThis.localStorage };

const { createAppointment, getAppointments, findAppointment } = await import('../src/services/appointmentService.js');

test('creates and persists an appointment with ownership metadata', () => {
  values.clear();
  const item = createAppointment({ name: 'آزمایش کاربر', phone: '09120000000', doctor: 'دکتر نمونه', date: '2026-12-26', time: '10:00', userId: 'demo-patient', userEmail: 'patient@ashkanmed.local' });
  assert.match(item.id, /^AM-\d+$/);
  assert.equal(item.status, 'در انتظار تأیید');
  assert.equal(getAppointments()[0].userId, 'demo-patient');
});

test('finds an appointment only when tracking code and phone both match', () => {
  const item = getAppointments()[0];
  assert.equal(findAppointment(item.id, item.phone)?.id, item.id);
  assert.equal(findAppointment(item.id, '09129999999'), undefined);
});

test('prevents two active appointments for the same doctor, date and time', async () => {
  values.clear();
  const first = createAppointment({ name: 'بیمار اول', phone: '09120000000', doctor: 'دکتر نمونه', date: '2026-12-26', time: '10:00' });
  assert.throws(() => createAppointment({ name: 'بیمار دوم', phone: '09121111111', doctor: 'دکتر نمونه', date: '2026-12-26', time: '10:00' }), { name: 'AppointmentConflictError' });
  assert.equal(getAppointments().length, 1);
  assert.equal(first.status, 'در انتظار تأیید');
});

test('cancelled slots become available and rescheduling checks availability', async () => {
  values.clear();
  const { cancelAppointment, rescheduleAppointment, isSlotAvailable } = await import('../src/services/appointmentService.js');
  const first = createAppointment({ name: 'بیمار اول', phone: '09120000000', doctor: 'دکتر نمونه', date: '2026-12-26', time: '10:00' });
  const second = createAppointment({ name: 'بیمار دوم', phone: '09121111111', doctor: 'دکتر نمونه', date: '2026-12-26', time: '11:00' });
  assert.throws(() => rescheduleAppointment(second.id, first.date, first.time), { name: 'AppointmentConflictError' });
  cancelAppointment(first.id);
  assert.equal(isSlotAvailable({ doctor: first.doctor, date: first.date, time: first.time }), true);
  assert.equal(rescheduleAppointment(second.id, first.date, first.time).time, '10:00');
});
