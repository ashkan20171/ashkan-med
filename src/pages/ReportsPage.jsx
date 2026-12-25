import { useMemo, useState } from 'react';
import { Activity, ArrowDownToLine, BarChart3, CalendarDays, ClipboardList, CreditCard, FlaskConical, Pill, Printer, RefreshCw, Users, Stethoscope, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAppointments } from '../services/appointmentService';
import { financeService } from '../services/financeService';
import { clinicService } from '../services/clinicService';
import { prescriptionService } from '../services/prescriptionService';
import { laboratoryService } from '../services/laboratoryService';
import { pharmacyService } from '../services/pharmacyService';
import { doctors } from '../data/mockData';

const periods = [{value:'7',label:'۷ روز'},{value:'30',label:'۳۰ روز'},{value:'90',label:'۹۰ روز'},{value:'365',label:'یک سال'},{value:'all',label:'همه زمان‌ها'}];
const parseDate = value => { const d = new Date(value); return Number.isNaN(d.getTime()) ? null : d; };
const money = value => `${Math.round(Number(value)||0).toLocaleString('fa-IR')} تومان`;
const csvCell = value => `"${String(value ?? '').replaceAll('"','""')}"`;
function downloadCsv(name, rows) {
  const csv = '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a'); link.href=url; link.download=name; link.click(); URL.revokeObjectURL(url);
}
function MiniBars({ data, valueKey='value' }) {
  const max = Math.max(1, ...data.map(x=>Number(x[valueKey])||0));
  return <div className="analytics-bars">{data.map((item,i)=><div className="analytics-bar-col" key={`${item.label}-${i}`}><div className="analytics-bar-track"><span style={{height:`${Math.max(3,(Number(item[valueKey])||0)/max*100)}%`}}/></div><small>{item.label}</small><b>{(Number(item[valueKey])||0).toLocaleString('fa-IR')}</b></div>)}</div>;
}
function Metric({icon:Icon,label,value,caption,tone='blue'}) { return <article className={`analytics-metric tone-${tone}`}><span className="analytics-metric-icon"><Icon size={20}/></span><div><small>{label}</small><strong>{value}</strong><p>{caption}</p></div></article>; }
export default function ReportsPage() {
  const { user } = useAuth();
  const [period,setPeriod] = useState('30');
  const [refresh,setRefresh] = useState(0);
  const role = user?.role || 'patient';
  const adminView = ['admin','staff'].includes(role);
  const data = useMemo(() => {
    const appointments = getAppointments() || [];
    const finance = financeService.list() || [];
    const clinics = clinicService.list() || [];
    const prescriptions = prescriptionService.list() || [];
    const lab = laboratoryService.getAll() || {orders:[],results:[]};
    const pharmacy = pharmacyService.getAll() || {medicines:[],movements:[],orders:[]};
    const cutoff = period === 'all' ? null : new Date(Date.now() - Number(period)*86400000);
    const inPeriod = item => { if (!cutoff) return true; const d=parseDate(item.date || item.createdAt); return !d || d >= cutoff; };
    const own = item => {
      if (adminView) return true;
      if (role === 'doctor') return item.doctorId === user?.id || item.doctorName === user?.name || item.doctor === user?.name;
      return item.patientId === user?.id || item.patientName === user?.name || item.name === user?.name || item.email === user?.email;
    };
    const visibleAppointments = appointments.filter(own).filter(inPeriod);
    const visibleFinance = finance.filter(item => (adminView || item.patientId === user?.id || item.patientEmail === user?.email) && inPeriod(item));
    const visiblePrescriptions = prescriptions.filter(own).filter(inPeriod);
    const visibleOrders = (lab.orders||[]).filter(own).filter(inPeriod);
    const visiblePharmacyOrders = (pharmacy.orders||[]).filter(own).filter(inPeriod);
    const successful = visibleFinance.filter(x=>['موفق','success','paid'].includes(String(x.status).toLowerCase()));
    const revenue = successful.reduce((sum,x)=>sum+(Number(x.amount)||0),0);
    const appointmentStatus = visibleAppointments.reduce((acc,x)=>{const k=x.status||'ثبت‌شده';acc[k]=(acc[k]||0)+1;return acc;},{});
    const daily = Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const key=d.toISOString().slice(0,10);return {label:d.toLocaleDateString('fa-IR',{day:'numeric',month:'short'}),value:visibleAppointments.filter(x=>String(x.date||'').slice(0,10)===key).length};});
    const medicines=pharmacy.medicines||[];
    return {appointments:visibleAppointments,finance:visibleFinance,clinics,prescriptions:visiblePrescriptions,labOrders:visibleOrders,labResults:(lab.results||[]),pharmacyOrders:visiblePharmacyOrders,medicines,movements:pharmacy.movements||[],successful,revenue,appointmentStatus,daily,lowStock:medicines.filter(m=>Number(m.stock)<=Number(m.minStock)).length,stockValue:medicines.reduce((s,m)=>s+(Number(m.stock)||0)*(Number(m.price)||0),0),doctorsCount:adminView?doctors.length:role==='doctor'?1:0};
  },[period,refresh,role,user,adminView]);
  const exportRows = [
    ['گزارش','مقدار'],['بازه زمانی',periods.find(p=>p.value===period)?.label],
    ['نوبت‌ها',data.appointments.length],['پرداخت‌ها',data.finance.length],['درآمد پرداخت‌شده (تومان)',data.revenue],
    ['نسخه‌ها',data.prescriptions.length],['درخواست آزمایش',data.labOrders.length],['کلینیک‌ها',adminView?data.clinics.length:'—'],
    ['داروهای کم‌موجود',adminView?data.lowStock:'—'],['ارزش تقریبی موجودی (تومان)',adminView?data.stockValue:'—']
  ];
  return <main className="system-page analytics-page"><div className="analytics-shell">
    <header className="analytics-header"><div><span className="eyebrow">INSIGHTS & PERFORMANCE</span><h1>گزارش‌ها و تحلیل عملکرد</h1><p>نمایی یکپارچه از فعالیت‌های ثبت‌شده در Ashkan Med؛ داده‌ها در این نسخه از فضای آزمایشی مرورگر خوانده می‌شوند.</p></div><div className="analytics-actions"><button className="btn btn-ghost" onClick={()=>window.print()}><Printer size={16}/> چاپ گزارش</button><button className="btn btn-primary" onClick={()=>downloadCsv('ashkan-med-report.csv',exportRows)}><ArrowDownToLine size={16}/> خروجی CSV</button></div></header>
    <section className="analytics-toolbar"><div><CalendarDays size={18}/><span>بازه گزارش</span></div><div className="analytics-periods">{periods.map(p=><button key={p.value} className={period===p.value?'active':''} onClick={()=>setPeriod(p.value)}>{p.label}</button>)}</div><button className="icon-btn" title="به‌روزرسانی داده‌ها" onClick={()=>setRefresh(x=>x+1)}><RefreshCw size={17}/></button></section>
    <section className="analytics-metrics">
      <Metric icon={CalendarDays} label="نوبت‌های ثبت‌شده" value={data.appointments.length.toLocaleString('fa-IR')} caption="در بازه انتخاب‌شده" tone="blue"/>
      <Metric icon={CreditCard} label="درآمد پرداخت‌شده" value={money(data.revenue)} caption={`${data.successful.length.toLocaleString('fa-IR')} پرداخت موفق`} tone="green"/>
      <Metric icon={ClipboardList} label="نسخه‌های پزشکی" value={data.prescriptions.length.toLocaleString('fa-IR')} caption="نسخه‌های قابل مشاهده" tone="violet"/>
      <Metric icon={FlaskConical} label="درخواست‌های آزمایش" value={data.labOrders.length.toLocaleString('fa-IR')} caption="درخواست‌های ثبت‌شده" tone="amber"/>
    </section>
    <section className="analytics-grid">
      <article className="analytics-panel analytics-wide"><div className="analytics-panel-head"><div><h2>روند نوبت‌ها</h2><p>تعداد نوبت‌های ثبت‌شده در هفت روز اخیر</p></div><BarChart3/></div><MiniBars data={data.daily}/></article>
      <article className="analytics-panel"><div className="analytics-panel-head"><div><h2>وضعیت نوبت‌ها</h2><p>تفکیک بر اساس وضعیت فعلی</p></div><Activity/></div><div className="analytics-status-list">{Object.entries(data.appointmentStatus).length?Object.entries(data.appointmentStatus).map(([label,count])=><div key={label}><span>{label}</span><b>{count.toLocaleString('fa-IR')}</b><i style={{width:`${count/Math.max(1,data.appointments.length)*100}%`}}/></div>):<p className="analytics-empty">هنوز داده‌ای برای نمایش وجود ندارد.</p>}</div></article>
      <article className="analytics-panel"><div className="analytics-panel-head"><div><h2>خدمات درمانی</h2><p>شاخص‌های نسخه و آزمایش</p></div><HeartPulseIcon/></div><div className="analytics-stat-lines"><div><span>نسخه‌های فعال</span><b>{data.prescriptions.filter(x=>x.status==='active').length.toLocaleString('fa-IR')}</b></div><div><span>آزمایش‌های دارای نتیجه</span><b>{data.labOrders.filter(x=>x.status==='resulted').length.toLocaleString('fa-IR')}</b></div><div><span>آزمایش‌های در انتظار</span><b>{data.labOrders.filter(x=>x.status!=='resulted').length.toLocaleString('fa-IR')}</b></div><div><span>سفارش‌های داروخانه</span><b>{data.pharmacyOrders.length.toLocaleString('fa-IR')}</b></div></div></article>
      {adminView && <><article className="analytics-panel"><div className="analytics-panel-head"><div><h2>عملکرد مراکز</h2><p>وضعیت کلینیک‌های ثبت‌شده</p></div><Building2/></div><div className="analytics-stat-lines"><div><span>کل مراکز</span><b>{data.clinics.length.toLocaleString('fa-IR')}</b></div><div><span>مراکز فعال</span><b>{data.clinics.filter(x=>x.status==='active').length.toLocaleString('fa-IR')}</b></div><div><span>پزشکان نمونه در فهرست</span><b>{data.doctorsCount.toLocaleString('fa-IR')}</b></div></div></article><article className="analytics-panel"><div className="analytics-panel-head"><div><h2>وضعیت داروخانه</h2><p>شاخص‌های موجودی انبار</p></div><Pill/></div><div className="analytics-stat-lines"><div><span>اقلام دارویی</span><b>{data.medicines.length.toLocaleString('fa-IR')}</b></div><div><span>اقلام کم‌موجود یا ناموجود</span><b className={data.lowStock?'analytics-warning':''}>{data.lowStock.toLocaleString('fa-IR')}</b></div><div><span>ارزش تقریبی موجودی</span><b>{money(data.stockValue)}</b></div><div><span>گردش‌های ثبت‌شده</span><b>{data.movements.length.toLocaleString('fa-IR')}</b></div></div></article></>}
    </section>
    <section className="analytics-panel analytics-table-panel"><div className="analytics-panel-head"><div><h2>آخرین فعالیت‌های قابل مشاهده</h2><p>خلاصه سوابق نوبت‌ها و تراکنش‌ها</p></div><Users/></div><div className="analytics-table-wrap"><table><thead><tr><th>نوع فعالیت</th><th>شناسه / عنوان</th><th>تاریخ</th><th>وضعیت / مبلغ</th></tr></thead><tbody>{[...data.appointments.slice(0,5).map(x=>({type:'نوبت',title:x.id||x.doctor||x.doctorName||'نوبت پزشکی',date:x.date,status:x.status||'ثبت‌شده'})),...data.finance.slice(0,5).map(x=>({type:'پرداخت',title:x.id||x.title,date:x.date,status:x.status==='موفق'?money(x.amount):x.status}))].sort((a,b)=>(parseDate(b.date)?.getTime()||0)-(parseDate(a.date)?.getTime()||0)).slice(0,8).map((x,i)=><tr key={`${x.type}-${x.title}-${i}`}><td>{x.type}</td><td>{x.title}</td><td>{x.date||'—'}</td><td>{x.status}</td></tr>)}</tbody></table>{!data.appointments.length&&!data.finance.length&&<p className="analytics-empty">فعالیتی در این بازه ثبت نشده است.</p>}</div></section>
    <footer className="analytics-footnote">گزارش‌ها صرفاً تحلیلی و نمایشی هستند؛ اطلاعات از LocalStorage خوانده می‌شوند و تا اتصال Backend، مبنای گزارش مالی یا مدیریتی رسمی نیستند.</footer>
  </div></main>;
}
function HeartPulseIcon(){return <Activity/>;}
