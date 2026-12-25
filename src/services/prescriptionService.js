import { storage } from '../utils/storage';

const KEY = 'prescriptions';
const seed = [
  { id: 'rx-1001', patientId: 'demo-patient', patientName: 'کاربر آزمایشی', doctorId: 'demo-doctor', doctorName: 'دکتر نمونه', date: '2026-12-20', diagnosis: 'نمونه آموزشی', note: 'این نسخه صرفاً برای نمایش امکانات سامانه است.', status: 'active', items: [{ id: 'med-1', name: 'استامینوفن (نمونه)', dosage: 'طبق دستور پزشک', frequency: 'در صورت نیاز', duration: '—', quantity: '۱ بسته', instructions: 'نمونه نمایشی؛ دستور واقعی محسوب نمی‌شود.' }] },
];
const read = () => storage.get(KEY, seed) || seed;
const write = value => { storage.set(KEY, value); return value; };
export const prescriptionService = {
  list: read,
  create(input) {
    const item = { ...input, id: `rx-${Date.now()}`, status: 'active', items: input.items.map((medicine, index) => ({ ...medicine, id: `med-${Date.now()}-${index}` })) };
    return write([item, ...read()]);
  },
  updateStatus(id, status) { return write(read().map(item => item.id === id ? { ...item, status } : item)); },
  remove(id) { return write(read().filter(item => item.id !== id)); },
};
