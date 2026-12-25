import { storage } from '../utils/storage';

const TX_KEY = 'ashkan-med-transactions';
const WALLET_KEY = 'ashkan-med-wallet';
const seed = [
  { id: 'TX-26001', title: 'ویزیت متخصص قلب', doctor: 'دکتر نیما فرهمند', date: '2026-12-18', amount: 850000, method: 'کیف پول', status: 'موفق' },
  { id: 'TX-26002', title: 'ویزیت عمومی', doctor: 'دکتر سارا احمدی', date: '2026-12-20', amount: 450000, method: 'پرداخت آنلاین', status: 'موفق' },
  { id: 'TX-26003', title: 'رزرو نوبت پوست', doctor: 'دکتر مریم نادری', date: '2026-12-24', amount: 650000, method: 'پرداخت آنلاین', status: 'در انتظار' },
];
const all = () => storage.get(TX_KEY, seed);
export const financeService = {
  list() { const items = all(); if (!storage.get(TX_KEY)) storage.set(TX_KEY, items); return items; },
  wallet() { return Number(storage.get(WALLET_KEY, 1250000)); },
  pay({ title, doctor, amount, method = 'پرداخت آنلاین' }) {
    const transactions = all();
    const item = { id: `TX-${Date.now()}`, title, doctor, amount: Number(amount), method, date: new Date().toISOString().slice(0, 10), status: 'موفق' };
    if (!Number.isFinite(item.amount) || item.amount <= 0) throw new Error('مبلغ پرداخت معتبر نیست.');
    if (method === 'کیف پول') {
      const balance = this.wallet();
      if (balance < item.amount) throw new Error('موجودی کیف پول کافی نیست.');
      storage.set(WALLET_KEY, balance - item.amount);
    }
    storage.set(TX_KEY, [item, ...transactions]);
    return item;
  },
  cancel(id) { const items = all().map((item) => item.id === id && item.status === 'در انتظار' ? { ...item, status: 'لغوشده' } : item); storage.set(TX_KEY, items); return items; },
};
