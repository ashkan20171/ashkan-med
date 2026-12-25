import { storage } from '../utils/storage';

const KEY = 'laboratory';
const seed = {
  catalog: [
    { id:'lab-cbc', name:'شمارش کامل خون (CBC)', category:'خون‌شناسی', sample:'خون', price:280000 },
    { id:'lab-fbs', name:'قند خون ناشتا (FBS)', category:'بیوشیمی', sample:'خون', price:150000 },
    { id:'lab-tsh', name:'هورمون تیروئید (TSH)', category:'هورمون', sample:'خون', price:420000 },
    { id:'lab-lipid', name:'پروفایل چربی خون', category:'بیوشیمی', sample:'خون', price:390000 },
    { id:'lab-ua', name:'آنالیز ادرار', category:'ادرار', sample:'ادرار', price:190000 },
    { id:'lab-vitd', name:'ویتامین D', category:'هورمون', sample:'خون', price:520000 },
  ],
  orders: [
    { id:'LO-26041', patientId:'demo-patient', patientName:'کاربر آزمایشی', doctorName:'دکتر نمونه', testIds:['lab-cbc','lab-fbs'], date:'2026-12-20', status:'resulted', priority:'normal', note:'نمونه آزمایشی' },
    { id:'LO-26042', patientId:'demo-patient', patientName:'کاربر آزمایشی', doctorName:'دکتر نمونه', testIds:['lab-tsh'], date:'2026-12-25', status:'processing', priority:'normal', note:'' },
  ],
  results: [
    { id:'LR-101', orderId:'LO-26041', testId:'lab-cbc', testName:'هموگلوبین', value:'14.2', unit:'g/dL', min:12, max:16, date:'2026-12-21', flag:'normal', note:'در محدوده مرجع' },
    { id:'LR-102', orderId:'LO-26041', testId:'lab-fbs', testName:'قند خون ناشتا', value:'108', unit:'mg/dL', min:70, max:100, date:'2026-12-21', flag:'high', note:'نیازمند بررسی پزشک' },
    { id:'LR-103', orderId:'LO-26042', testId:'lab-tsh', testName:'TSH', value:'—', unit:'µIU/mL', min:0.4, max:4, date:'2026-12-25', flag:'pending', note:'نتیجه هنوز آماده نیست' },
  ],
};
const read = () => storage.get(KEY, seed) || seed;
const write = data => { storage.set(KEY, data); return data; };
export const laboratoryService = {
  getAll: read,
  createOrder(input) {
    const data = read();
    const order = { ...input, id:`LO-${Date.now()}`, status:'registered', date:input.date || new Date().toISOString().slice(0,10), priority:input.priority || 'normal' };
    write({ ...data, orders:[order,...data.orders] });
    return order;
  },
  updateOrderStatus(id, status) {
    const data = read();
    return write({ ...data, orders:data.orders.map(o=>o.id===id?{...o,status}:o) });
  },
  addResult(input) {
    const data = read();
    const order = data.orders.find(o=>o.id===input.orderId);
    if (!order) throw new Error('درخواست آزمایش پیدا نشد.');
    const result = { ...input, id:`LR-${Date.now()}`, date:input.date || new Date().toISOString().slice(0,10), value:String(input.value), min:Number(input.min), max:Number(input.max), flag:Number(input.value)<Number(input.min)?'low':Number(input.value)>Number(input.max)?'high':'normal' };
    write({ ...data, results:[result,...data.results], orders:data.orders.map(o=>o.id===order.id?{...o,status:'resulted'}:o) });
    return result;
  },
  removeResult(id) {
    const data=read();
    return write({ ...data, results:data.results.filter(r=>r.id!==id) });
  },
};
