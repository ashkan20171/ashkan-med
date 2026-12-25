import { storage } from '../utils/storage';

const KEY = 'pharmacy';
const seed = {
  medicines: [
    { id:'med-a1', name:'استامینوفن ۵۰۰', generic:'Acetaminophen', category:'مسکن و ضد درد', form:'قرص', strength:'۵۰۰ میلی‌گرم', stock:124, minStock:30, price:45000, expiry:'2027-09-30', requiresPrescription:false },
    { id:'med-a2', name:'ایبوپروفن ۴۰۰', generic:'Ibuprofen', category:'ضدالتهاب', form:'قرص', strength:'۴۰۰ میلی‌گرم', stock:18, minStock:25, price:68000, expiry:'2027-03-31', requiresPrescription:false },
    { id:'med-a3', name:'آموکسی‌سیلین ۵۰۰', generic:'Amoxicillin', category:'آنتی‌بیوتیک', form:'کپسول', strength:'۵۰۰ میلی‌گرم', stock:8, minStock:20, price:95000, expiry:'2027-01-31', requiresPrescription:true },
    { id:'med-a4', name:'ویتامین D3', generic:'Cholecalciferol', category:'مکمل', form:'سافت‌ژل', strength:'۱۰۰۰ واحد', stock:76, minStock:20, price:115000, expiry:'2028-04-30', requiresPrescription:false },
    { id:'med-a5', name:'لوراتادین ۱۰', generic:'Loratadine', category:'ضدحساسیت', form:'قرص', strength:'۱۰ میلی‌گرم', stock:42, minStock:15, price:72000, expiry:'2027-12-31', requiresPrescription:false },
    { id:'med-a6', name:'متفورمین ۵۰۰', generic:'Metformin', category:'دیابت', form:'قرص', strength:'۵۰۰ میلی‌گرم', stock:0, minStock:25, price:58000, expiry:'2027-08-31', requiresPrescription:true },
  ],
  movements: [
    { id:'mov-1', medicineId:'med-a1', type:'in', quantity:50, date:'2026-12-18', note:'ورود موجودی اولیه' },
    { id:'mov-2', medicineId:'med-a2', type:'out', quantity:12, date:'2026-12-22', note:'خروج نمونه' },
  ],
  orders: [],
};
const read=()=>storage.get(KEY,seed)||seed;
const write=data=>{storage.set(KEY,data);return data;};
export const pharmacyService={
  getAll:read,
  addMedicine(input){
    const data=read();
    const item={...input,id:`med-${Date.now()}`,stock:Number(input.stock),minStock:Number(input.minStock),price:Number(input.price),requiresPrescription:Boolean(input.requiresPrescription)};
    write({...data,medicines:[item,...data.medicines]});
    return item;
  },
  updateMedicine(id,patch){
    const data=read();
    return write({...data,medicines:data.medicines.map(m=>m.id===id?{...m,...patch}:m)});
  },
  recordMovement({medicineId,type,quantity,note}){
    const data=read(); const medicine=data.medicines.find(m=>m.id===medicineId);
    if(!medicine)throw new Error('دارو پیدا نشد.');
    const amount=Number(quantity);
    if(!Number.isFinite(amount)||amount<=0)throw new Error('تعداد واردشده معتبر نیست.');
    if(type==='out'&&medicine.stock<amount)throw new Error('موجودی برای این خروج کافی نیست.');
    const movement={id:`mov-${Date.now()}`,medicineId,type,quantity:amount,date:new Date().toISOString().slice(0,10),note:note||''};
    write({...data,medicines:data.medicines.map(m=>m.id===medicineId?{...m,stock:m.stock+(type==='in'?amount:-amount)}:m),movements:[movement,...data.movements]});
    return movement;
  },
  createOrder(input){
    const data=read();
    const order={...input,id:`PH-${Date.now()}`,status:'registered',createdAt:new Date().toISOString()};
    write({...data,orders:[order,...data.orders]});
    return order;
  },
  updateOrderStatus(id,status){
    const data=read();
    return write({...data,orders:data.orders.map(o=>o.id===id?{...o,status}:o)});
  },
};
