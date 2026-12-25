import { useMemo, useState } from 'react';
import { ArrowLeft, Bot, CheckCircle2, MapPin, SlidersHorizontal, Sparkles, Star, Video, Clock3, Info } from 'lucide-react';
import { getRecommendationOptions, loadRecommendationPreferences, recommendDoctors, saveRecommendationPreferences } from '../services/recommendationService';

const options = getRecommendationOptions();
const initial = loadRecommendationPreferences() || { specialty:'قلب و عروق', city:'همه شهرها', mode:'بدون ترجیح', budget:1000000, priority:'balanced' };
const money = value => new Intl.NumberFormat('fa-IR').format(value) + ' تومان';

export default function RecommendationsPage({ navigate }) {
  const [form,setForm] = useState(initial);
  const [submitted,setSubmitted] = useState(Boolean(loadRecommendationPreferences()));
  const results = useMemo(()=>submitted ? recommendDoctors(form) : [],[form,submitted]);
  const update = (key,value)=>setForm(current=>({...current,[key]:value}));
  const submit = e => { e.preventDefault(); saveRecommendationPreferences(form); setSubmitted(true); };
  return <main className="recommend-page" dir="rtl">
    <header className="system-topbar"><button className="btn btn-ghost small" onClick={() => navigate('/')}>بازگشت به خانه</button><div className="clinic-top-title"><Bot size={21}/><strong>دستیار هوشمند انتخاب پزشک</strong></div><span className="muted">Ashkan Med AI</span></header>
    <div className="recommend-wrap">
      <section className="recommend-hero"><div className="recommend-orb"><Sparkles size={26}/></div><span className="eyebrow">SMART DOCTOR MATCHING</span><h1>پزشک مناسب‌تان را هوشمندانه پیدا کنید</h1><p>چند ترجیح ساده را مشخص کنید تا پزشکان موجود را بر اساس تخصص، شهر، بودجه و نوع ویزیت مرتب کنیم.</p><div className="recommend-trust"><span><CheckCircle2 size={15}/> پیشنهادهای شفاف</span><span><SlidersHorizontal size={15}/> قابل تنظیم</span><span><Info size={15}/> بدون تشخیص پزشکی</span></div></section>
      <div className="recommend-layout">
        <form className="recommend-form" onSubmit={submit}>
          <div className="recommend-form-title"><div><span className="eyebrow">YOUR PREFERENCES</span><h2>چه چیزی برایتان مهم‌تر است؟</h2></div><span className="recommend-step">۱ / ۱</span></div>
          <label>تخصص موردنظر<select value={form.specialty} onChange={e=>update('specialty',e.target.value)}><option value="">همه تخصص‌ها</option>{options.specialties.map(s=><option key={s}>{s}</option>)}</select></label>
          <label>شهر یا محدوده<select value={form.city} onChange={e=>update('city',e.target.value)}>{options.cities.map(s=><option key={s}>{s}</option>)}</select></label>
          <label>نوع ویزیت<select value={form.mode} onChange={e=>update('mode',e.target.value)}>{options.modes.map(s=><option key={s}>{s}</option>)}</select></label>
          <label>حداکثر بودجه ویزیت<select value={form.budget} onChange={e=>update('budget',Number(e.target.value))}>{options.budgets.map(b=><option key={b.value} value={b.value}>{b.label}</option>)}</select></label>
          <fieldset><legend>اولویت اصلی شما</legend><div className="recommend-priorities">{[['balanced','تعادل کلی'],['rating','بالاترین امتیاز'],['price','هزینه کمتر'],['availability','نوبت نزدیک‌تر']].map(([value,label])=><button type="button" key={value} className={form.priority===value?'active':''} onClick={()=>update('priority',value)}>{label}</button>)}</div></fieldset>
          <button className="btn btn-primary recommend-submit" type="submit"><Sparkles size={17}/> پیشنهاد پزشکان <ArrowLeft size={16}/></button>
          <button className="recommend-reset" type="button" onClick={()=>{const clean={specialty:'',city:'همه شهرها',mode:'بدون ترجیح',budget:1000000,priority:'balanced'};setForm(clean);setSubmitted(false);saveRecommendationPreferences(clean);}}>پاک کردن ترجیحات</button>
        </form>
        <section className="recommend-results"><div className="recommend-results-head"><div><span className="eyebrow">MATCHED SPECIALISTS</span><h2>{submitted?'پیشنهادهای متناسب با شما':'آماده دریافت پیشنهاد'}</h2><p>{submitted?`${results.length.toLocaleString('fa-IR')} پزشک مطابق معیارهای انتخابی`:'ترجیحات خود را وارد کنید تا فهرست پزشکان مرتب شود.'}</p></div><div className="recommend-ai-mark"><Bot size={24}/></div></div>
          {!submitted&&<div className="recommend-empty"><Sparkles size={30}/><strong>پیشنهاد شخصی‌سازی‌شده دریافت کنید</strong><span>فرم را تکمیل و روی «پیشنهاد پزشکان» کلیک کنید.</span></div>}
          {submitted&&results.length===0&&<div className="recommend-empty"><Info size={28}/><strong>پزشکی با این ترکیب پیدا نشد</strong><span>بودجه یا فیلترهای انتخابی را کمی تغییر دهید.</span></div>}
          {results.map((doctor,index)=><article className="recommend-doctor" key={doctor.id}><div className={`doctor-result-avatar ${doctor.color||'blue'}`}>{doctor.initials}</div><div className="recommend-doctor-main"><div className="recommend-doctor-title"><h3>{doctor.name}</h3>{index===0&&<span className="recommend-best"><Sparkles size={12}/> بهترین تطابق</span>}</div><p>{doctor.specialty} · {doctor.experience}</p><div className="recommend-meta"><span><Star size={14} fill="currentColor"/> {doctor.score.toLocaleString('fa-IR')} ({doctor.reviews||0} نظر)</span><span><MapPin size={14}/>{doctor.city} · {doctor.clinic}</span><span><Clock3 size={14}/>{doctor.next}</span></div><div className="recommend-reasons">{doctor.reasons.map(reason=><span key={reason}><CheckCircle2 size={12}/>{reason}</span>)}</div></div><aside className="recommend-doctor-side"><div className="recommend-match"><strong>{doctor.matchScore.toLocaleString('fa-IR')}٪</strong><small>تطابق معیارها</small></div><b>{money(doctor.priceValue)}</b><small>هزینه ویزیت</small><div className="doctor-mode-tags">{doctor.modes.map(m=><span key={m}>{m==='آنلاین'?<Video size={12}/>:<MapPin size={12}/>} {m}</span>)}</div><button className="btn btn-primary small" onClick={()=>navigate('/login')}>مشاهده و رزرو <ArrowLeft size={14}/></button></aside></article>)}
          {submitted&&<p className="recommend-footnote"><Info size={14}/> امتیاز تطابق صرفاً بر اساس فیلترها و داده‌های آزمایشی محاسبه شده و تضمین کیفیت درمان یا نتیجه پزشکی نیست.</p>}
        </section>
      </div>
      <section className="recommend-safety"><div><Info size={19}/><strong>این ابزار تشخیص یا تریاژ پزشکی نیست.</strong></div><p>برای انتخاب پزشک، از تخصص و ترجیحات خود استفاده کنید. اگر علائم شدید یا وضعیت اورژانسی دارید، منتظر پیشنهاد این سامانه نمانید و با خدمات اورژانس محل زندگی‌تان تماس بگیرید.</p></section>
    </div>
  </main>;
}
