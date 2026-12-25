import { storage } from '../utils/storage.js';
const KEY = 'ashkan-med-staff-v1';
const seed = [
 {id:'emp-101',name:'دکتر نیما فرهمند',role:'پزشک',specialty:'قلب و عروق',clinicId:'cl-101',phone:'09120000001',email:'nima@example.test',status:'active',shifts:['شنبه','دوشنبه','چهارشنبه'],leave:[]},
 {id:'emp-102',name:'دکتر سارا احمدی',role:'پزشک',specialty:'داخلی',clinicId:'cl-101',phone:'09120000002',email:'sara@example.test',status:'active',shifts:['یکشنبه','سه‌شنبه'],leave:[]},
 {id:'emp-103',name:'مینا کریمی',role:'پذیرش',specialty:'',clinicId:'cl-102',phone:'09120000003',email:'mina@example.test',status:'active',shifts:['شنبه','یکشنبه','دوشنبه'],leave:[]}
];
const clone = x => JSON.parse(JSON.stringify(x));
const read = () => { const x=storage.get(KEY,null); if(Array.isArray(x)) return x; storage.set(KEY,seed); return clone(seed); };
const required = (v,l) => { const s=String(v??'').trim(); if(!s) throw new Error(`${l} الزامی است.`); return s; };
const roles=['پزشک','پرستار','پذیرش','مدیر شعبه','کارمند'];
const days=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
export const staffService={
 list(filters={}) { return clone(read().filter(p=>(!filters.clinicId||filters.clinicId==='all'||p.clinicId===filters.clinicId)&&(!filters.status||filters.status==='all'||p.status===filters.status)&&(!filters.query||`${p.name} ${p.role} ${p.specialty} ${p.email}`.toLowerCase().includes(filters.query.toLowerCase())))); },
 get(id){return clone(read().find(p=>p.id===id)||null);},
 save(input){const name=required(input.name,'نام'); const clinicId=required(input.clinicId,'شعبه'); const role=required(input.role,'سمت'); if(!roles.includes(role)) throw new Error('سمت معتبر نیست.'); const email=String(input.email||'').trim().toLowerCase(); if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('ایمیل معتبر نیست.'); const all=read(); if(email&&all.some(p=>p.email===email&&p.id!==input.id)) throw new Error('این ایمیل قبلاً ثبت شده است.'); const record={id:input.id||`emp-${Date.now()}`,name,clinicId,role,specialty:String(input.specialty||'').trim(),phone:String(input.phone||'').trim(),email,status:input.status==='inactive'?'inactive':'active',shifts:Array.isArray(input.shifts)?[...new Set(input.shifts.filter(d=>days.includes(d)))]:[],leave:Array.isArray(input.leave)?input.leave:[]}; storage.set(KEY,all.some(p=>p.id===record.id)?all.map(p=>p.id===record.id?record:p):[record,...all]); return clone(record);},
 remove(id){const next=read().filter(p=>p.id!==id);storage.set(KEY,next);return clone(next);},
 addLeave(id,{date,reason=''}){required(date,'تاریخ مرخصی');const all=read();const person=all.find(p=>p.id===id);if(!person)throw new Error('کارمند پیدا نشد.');if(person.leave.some(x=>x.date===date))throw new Error('برای این تاریخ مرخصی ثبت شده است.');const updated={...person,leave:[...person.leave,{id:`leave-${Date.now()}`,date,reason:String(reason).trim(),status:'approved'}]};storage.set(KEY,all.map(p=>p.id===id?updated:p));return clone(updated);},
 removeLeave(id,leaveId){const next=read().map(p=>p.id===id?{...p,leave:p.leave.filter(x=>x.id!==leaveId)}:p);storage.set(KEY,next);return clone(next.find(p=>p.id===id)||null);},
 roles(){return [...roles];}, weekdays(){return [...days];}
};
