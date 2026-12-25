import { storage } from '../utils/storage';

const KEY = 'insurance';
const seed = {
  providers: [
    { id: 'ins-1', name: 'بیمه سلامت ایران', nameEn: 'Iran Health Insurance', code: 'IHIO', phone: '1666', active: true, plans: ['پایه', 'تکمیلی'] },
    { id: 'ins-2', name: 'تأمین اجتماعی', nameEn: 'Social Security Organization', code: 'SSO', phone: '1420', active: true, plans: ['درمانی'] },
    { id: 'ins-3', name: 'بیمه آسیا', nameEn: 'Asia Insurance', code: 'ASIA', phone: '021-9100', active: true, plans: ['تکمیلی'] },
  ],
  policies: [
    { id: 'pol-1', patient: 'کاربر نمونه', providerId: 'ins-1', policyNo: 'IH-2048-119', plan: 'پایه', startDate: '2026-01-01', endDate: '2026-12-29', status: 'active', coverage: 70, ceiling: 50000000 },
    { id: 'pol-2', patient: 'کاربر نمونه', providerId: 'ins-3', policyNo: 'AS-8831-02', plan: 'تکمیلی', startDate: '2026-03-01', endDate: '2027-02-28', status: 'active', coverage: 85, ceiling: 120000000 },
  ],
  claims: [
    { id: 'cl-1', policyId: 'pol-1', service: 'ویزیت متخصص', date: '2026-12-18', amount: 1200000, covered: 840000, status: 'approved' },
    { id: 'cl-2', policyId: 'pol-2', service: 'آزمایش خون', date: '2026-12-20', amount: 2500000, covered: 2125000, status: 'pending' },
  ],
};
function read() { return storage.get(KEY, seed) || seed; }
function write(data) { storage.set(KEY, data); return data; }
export const insuranceService = {
  getAll: read,
  addProvider(input) {
    const data = read();
    const provider = { ...input, id: `ins-${Date.now()}`, active: true, plans: input.plans || [] };
    write({ ...data, providers: [provider, ...data.providers] });
    return provider;
  },
  toggleProvider(id) {
    const data = read();
    return write({ ...data, providers: data.providers.map(p => p.id === id ? { ...p, active: !p.active } : p) });
  },
  addPolicy(input) {
    const data = read();
    const policy = { ...input, id: `pol-${Date.now()}`, status: 'active', coverage: Number(input.coverage), ceiling: Number(input.ceiling) };
    write({ ...data, policies: [policy, ...data.policies] });
    return policy;
  },
  removePolicy(id) {
    const data = read();
    return write({ ...data, policies: data.policies.filter(p => p.id !== id) });
  },
  addClaim(input) {
    const data = read();
    const policy = data.policies.find(p => p.id === input.policyId);
    if (!policy) throw new Error('بیمه‌نامه انتخاب‌شده معتبر نیست.');
    const amount = Number(input.amount);
    const claim = { ...input, id: `cl-${Date.now()}`, amount, covered: Math.round(amount * policy.coverage / 100), status: 'pending' };
    write({ ...data, claims: [claim, ...data.claims] });
    return claim;
  },
  updateClaimStatus(id, status) {
    const data = read();
    return write({ ...data, claims: data.claims.map(c => c.id === id ? { ...c, status } : c) });
  },
};
