import { useEffect, useMemo, useState } from 'react';
import { Search, X, ArrowUpRight, Command } from 'lucide-react';
const destinations=[
 {title:'صفحه اصلی',desc:'معرفی و رزرو نوبت',path:'/' ,keys:'خانه home'},
 {title:'پزشکان و جست‌وجو',desc:'یافتن پزشک و تخصص',path:'/doctors',keys:'پزشک دکتر تخصص'},
 {title:'نقشه مراکز',desc:'موقعیت کلینیک‌ها',path:'/map',keys:'نقشه مکان کلینیک'},
 {title:'پیشنهاد هوشمند پزشک',desc:'راهنمای انتخاب پزشک',path:'/recommendations',keys:'پیشنهاد هوشمند'},
 {title:'پرونده پزشکی',desc:'سوابق و مدارک درمانی',path:'/records',keys:'پرونده سابقه'},
 {title:'امور مالی',desc:'پرداخت‌ها و رسیدها',path:'/billing',keys:'مالی پرداخت کیف پول'},
 {title:'پیام‌ها',desc:'مرکز پیام و گفتگو',path:'/messages',keys:'پیام چت گفتگو'},
 {title:'بیمه',desc:'اطلاعات پوشش بیمه',path:'/insurance',keys:'بیمه پوشش'},
 {title:'نسخه‌ها',desc:'نسخه‌های پزشکی',path:'/prescriptions',keys:'نسخه دارو'},
 {title:'ویزیت آنلاین',desc:'مشاوره از راه دور',path:'/telemedicine',keys:'آنلاین ویدئو مشاوره'},
 {title:'آزمایشگاه',desc:'درخواست و نتایج آزمایش',path:'/laboratory',keys:'آزمایش جواب'},
 {title:'داروخانه',desc:'داروها و موجودی',path:'/pharmacy',keys:'دارو موجودی'},
 {title:'گزارش‌ها',desc:'تحلیل شاخص‌ها',path:'/reports',keys:'گزارش آمار تحلیل'},
 {title:'تنظیمات',desc:'زبان، تقویم و اعلان‌ها',path:'/settings',keys:'تنظیمات پروفایل زبان تقویم'},
 {title:'اتاق‌ها و تجهیزات',desc:'مدیریت منابع و تخصیص اتاق',path:'/resources',keys:'اتاق تجهیزات منابع کلینیک'},
 {title:'مدیریت پرسنل',desc:'کارکنان، سمت‌ها، شیفت‌ها و مرخصی',path:'/staff',keys:'پرسنل کارمند منابع انسانی شیفت مرخصی'},
 {title:'گزارش فعالیت کاربران',desc:'تاریخچه ورود و تغییرات مدیریتی',path:'/audit',keys:'حسابرسی audit log فعالیت تاریخچه رویداد'},
 {title:'پشتیبانی و درخواست‌ها',desc:'ثبت و پیگیری درخواست و شکایت',path:'/support',keys:'تیکت پشتیبانی شکایت درخواست پیگیری helpdesk'},
 {title:'مرکز راهنما',desc:'پرسش‌های متداول و راهنما',path:'/help',keys:'راهنما کمک سوال پرسش'}
];
export default function GlobalSearch({navigate}) {
 const [open,setOpen]=useState(false),[query,setQuery]=useState('');
 useEffect(()=>{
  const handler=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setOpen(v=>!v)}if(e.key==='Escape')setOpen(false)};
  window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler);
 },[]);
 const results=useMemo(()=>destinations.filter(d=>`${d.title} ${d.desc} ${d.keys}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0,8),[query]);
 const go=path=>{setOpen(false);setQuery('');navigate(path)};
 return <>{<button className="global-search-trigger" onClick={()=>setOpen(true)} aria-label="جست‌وجوی سراسری"><Search size={16}/><span>جست‌وجو در سامانه</span><kbd>Ctrl K</kbd></button>}{open&&<div className="global-search-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setOpen(false)}><section className="global-search-dialog" role="dialog" aria-modal="true" aria-label="جست‌وجوی سراسری"><header><Search/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="نام بخش یا خدمت را بنویسید..."/><button onClick={()=>setOpen(false)} aria-label="بستن"><X/></button></header><div className="global-search-results">{results.length?results.map(item=><button key={item.path} onClick={()=>go(item.path)}><span><b>{item.title}</b><small>{item.desc}</small></span><ArrowUpRight size={16}/></button>):<p>نتیجه‌ای پیدا نشد. عبارت دیگری را امتحان کنید.</p>}</div><footer><span><Command size={13}/> Ctrl K برای باز کردن جست‌وجو</span><span>Esc برای بستن</span></footer></section></div>}</>;
}
