import { getAppointments, createAppointment, updateAppointment } from './appointmentService';
const KEY = 'ashkan-med-reception-log';
export function listReceptionAppointments() { return getAppointments(); }
export function updateReceptionStatus(id, status) {
  const updated = updateAppointment(id, { status });
  const log = getReceptionLog();
  localStorage.setItem(KEY, JSON.stringify([{ id, status, at: new Date().toISOString() }, ...log].slice(0, 100)));
  return getAppointments();
}
export function registerWalkIn(data) {
  return createAppointment({ ...data, status: 'تأیید شده', visitType: 'حضوری', source: 'reception' });
}
export function getReceptionLog() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } }
