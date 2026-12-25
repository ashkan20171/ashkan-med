import { storage } from '../utils/storage';

const KEY = 'ashkan-med-clinics-v1';
const initial = [
  { id: 'cl-101', name: 'کلینیک سلامت آریا', city: 'تهران', address: 'خیابان ولیعصر، بالاتر از پارک ساعی', phone: '021-88776655', email: 'info@arya.example', status: 'active', hours: 'شنبه تا چهارشنبه، ۸ تا ۲۰', doctors: ['دکتر نیما فرهمند', 'دکتر سارا احمدی'], services: [{ id: 'sv-1', name: 'ویزیت عمومی', price: 450000, duration: 20 }, { id: 'sv-2', name: 'متخصص قلب', price: 850000, duration: 30 }], capacity: 42 },
  { id: 'cl-102', name: 'مرکز تخصصی مهر', city: 'اصفهان', address: 'خیابان توحید، مجتمع پزشکی مهر', phone: '031-32221100', email: 'contact@mehr.example', status: 'active', hours: 'شنبه تا پنجشنبه، ۹ تا ۱۸', doctors: ['دکتر علی رضایی'], services: [{ id: 'sv-3', name: 'مشاوره داخلی', price: 600000, duration: 25 }], capacity: 28 },
  { id: 'cl-103', name: 'درمانگاه سپید', city: 'شیراز', address: 'معالی‌آباد، بلوار پزشکان', phone: '071-36360000', email: 'hello@sepid.example', status: 'inactive', hours: 'شنبه تا چهارشنبه، ۸ تا ۱۶', doctors: ['دکتر مریم نادری'], services: [{ id: 'sv-4', name: 'ویزیت پوست', price: 700000, duration: 30 }], capacity: 20 }
];
const copy = (value) => JSON.parse(JSON.stringify(value));
const read = () => { const value = storage.get(KEY, null); if (value) return value; storage.set(KEY, initial); return copy(initial); };
const clean = (value, label) => { const result = String(value ?? '').trim(); if (!result) throw new Error(`${label} الزامی است.`); return result; };
export const clinicService = {
  list() { return copy(read()); },
  get(id) { return copy(read().find((clinic) => clinic.id === id) ?? null); },
  save(input) {
    const name = clean(input.name, 'نام کلینیک');
    const city = clean(input.city, 'شهر');
    const address = clean(input.address, 'آدرس');
    const items = read();
    const record = { id: input.id || `cl-${Date.now()}`, name, city, address, phone: String(input.phone ?? '').trim(), email: String(input.email ?? '').trim(), hours: String(input.hours ?? 'شنبه تا پنجشنبه، ۸ تا ۱۸').trim(), status: input.status === 'inactive' ? 'inactive' : 'active', doctors: Array.isArray(input.doctors) ? input.doctors : [], services: Array.isArray(input.services) ? input.services : [], capacity: Math.max(0, Number(input.capacity) || 0) };
    const exists = items.some((item) => item.id === record.id);
    const next = exists ? items.map((item) => item.id === record.id ? record : item) : [record, ...items];
    storage.set(KEY, next); return copy(record);
  },
  remove(id) { const next = read().filter((item) => item.id !== id); storage.set(KEY, next); return copy(next); },
  addService(clinicId, input) {
    const name = clean(input.name, 'نام خدمت'); const price = Number(input.price);
    if (!Number.isFinite(price) || price < 0) throw new Error('هزینه خدمت معتبر نیست.');
    const items = read().map((clinic) => clinic.id !== clinicId ? clinic : { ...clinic, services: [...clinic.services, { id: `sv-${Date.now()}`, name, price, duration: Math.max(5, Number(input.duration) || 20) }] });
    if (!items.some((item) => item.id === clinicId)) throw new Error('کلینیک پیدا نشد.');
    storage.set(KEY, items); return copy(items.find((item) => item.id === clinicId));
  },
  removeService(clinicId, serviceId) { const items = read().map((clinic) => clinic.id === clinicId ? { ...clinic, services: clinic.services.filter((service) => service.id !== serviceId) } : clinic); storage.set(KEY, items); return copy(items.find((item) => item.id === clinicId)); }
};
