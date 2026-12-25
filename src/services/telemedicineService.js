import { storage } from '../utils/storage';

const KEY = 'telemedicine-sessions';
const seed = [
  { id: 'tm-1001', patientId: 'demo-patient', patientName: 'کاربر آزمایشی', doctorId: 'demo-doctor', doctorName: 'دکتر نمونه', specialty: 'پزشک عمومی', date: '2026-12-27', time: '10:30', duration: 20, type: 'video', status: 'scheduled', reason: 'مشاوره پیگیری', notes: '', messages: [] },
  { id: 'tm-1002', patientId: 'demo-patient', patientName: 'کاربر آزمایشی', doctorId: 'demo-doctor', doctorName: 'دکتر نمونه', specialty: 'پزشک عمومی', date: '2026-12-22', time: '16:00', duration: 15, type: 'audio', status: 'completed', reason: 'پیگیری درمان', notes: 'جلسه نمونه؛ اطلاعات پزشکی واقعی نیست.', messages: [] },
];
const read = () => storage.get(KEY, seed) || seed;
const write = value => { storage.set(KEY, value); return value; };
export const telemedicineService = {
  list: read,
  create(input) {
    const session = { ...input, id: `tm-${Date.now()}`, status: 'scheduled', duration: Number(input.duration || 20), notes: '', messages: [] };
    return write([session, ...read()]);
  },
  updateStatus(id, status) {
    return write(read().map(item => item.id === id ? { ...item, status } : item));
  },
  addMessage(id, message) {
    return write(read().map(item => item.id === id ? { ...item, messages: [...(item.messages || []), { id: `msg-${Date.now()}`, ...message, createdAt: new Date().toISOString() }] } : item));
  },
  saveNotes(id, notes) {
    return write(read().map(item => item.id === id ? { ...item, notes } : item));
  },
  remove(id) { return write(read().filter(item => item.id !== id)); },
};
