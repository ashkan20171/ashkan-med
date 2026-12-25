import { storage } from '../utils/storage';

const KEY = 'medical-records';
const seed = [
  { id: 'MR-1001', patientId: 'demo-patient', type: 'visit', title: 'ویزیت متخصص قلب', doctor: 'دکتر نیما فرهمند', date: '2026-11-18', note: 'پیگیری فشار خون و بررسی نتیجه نوار قلب.', status: 'ثبت‌شده' },
  { id: 'MR-1002', patientId: 'demo-patient', type: 'lab', title: 'آزمایش خون کامل (CBC)', doctor: 'آزمایشگاه مهر', date: '2026-11-12', note: 'نتیجه آزمایش در پرونده ثبت شده است.', status: 'آماده' },
  { id: 'MR-1003', patientId: 'demo-patient', type: 'prescription', title: 'نسخه دارویی', doctor: 'دکتر نیما فرهمند', date: '2026-10-29', note: 'نمونه نمایشی؛ برای مصرف دارو به نسخه واقعی پزشک مراجعه کنید.', status: 'ثبت‌شده' },
];
function all() { return storage.get(KEY, seed); }
export const medicalRecordService = {
  list() { const records = all(); if (!storage.get(KEY)) storage.set(KEY, records); return records; },
  add(record) { const records = [{ ...record, id: `MR-${Date.now()}`, date: record.date || new Date().toISOString().slice(0, 10), status: 'ثبت‌شده' }, ...all()]; storage.set(KEY, records); return records; },
  remove(id) { const records = all().filter((item) => item.id !== id); storage.set(KEY, records); return records; },
};
