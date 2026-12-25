import { useEffect, useState } from 'react';
import { Bell, CalendarDays, Globe2, LockKeyhole, Palette, Save, ShieldCheck, UserRound, Settings2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { storage } from '../utils/storage';

const DEFAULT_NOTICES = { appointment:true, payments:true, prescriptions:true, laboratory:true, marketing:false, email:true, sms:false };
export default function SettingsPage({ navigate }) {
  const { user } = useAuth();
  const { language,setLanguage,theme,setTheme } = usePreferences();
  const [profile,setProfile] = useState(() => storage.get(`settings-profile-${user?.id||'guest'}`, {name:user?.name||'',email:user?.email||'',phone:user?.phone||'',nationalId:user?.nationalId||''}));
  const [calendar,setCalendar] = useState(storage.get('calendar','jalali'));
  const [notices,setNotices] = useState({...DEFAULT_NOTICES,...storage.get(`settings-notices-${user?.id||'guest'}`,{})});
  const [saved,setSaved] = useState(false);
  const [security,setSecurity] = useState(storage.get(`settings-security-${user?.id||'guest'}`,{twoFactor:false,sessionAlerts:true}));
  useEffect(()=>{setSaved(false)},[profile,language,theme,calendar,notices,security]);
  const save = e => {
    e.preventDefault();
    storage.set(`settings-profile-${user?.id||'guest'}`,profile);
    storage.set(`settings-notices-${user?.id||'guest'}`,notices);
    storage.set(`settings-security-${user?.id||'guest'}`,security);
    storage.set('calendar',calendar);
    setSaved(true);
  };
  const toggleNotice = key => setNotices(v=>({...v,[key]:!v[key]}));
  const toggleSecurity = key => setSecurity(v=>({...v,[key]:!v[key]}));
  return <main className="system-page settings-page"><div className="settings-shell">
    <header className="settings-header"><div><span className="eyebrow">ACCOUNT & PREFERENCES</span><h1>تنظیمات و شخصی‌سازی</h1><p>پروفایل، ظاهر سامانه، تقویم و شیوه دریافت اعلان‌ها را مدیریت کنید.</p></div><button className="btn btn-ghost" onClick={()=>navigate('/'+(user?.role||'patient'))}>بازگشت به پنل</button></header>
    <form onSubmit={save} className="settings-layout">
      <section className="settings-main">
        <article className="settings-card"><div className="settings-card-title"><span><UserRound/></span><div><h2>اطلاعات پروفایل</h2><p>اطلاعات نمایشی حساب کاربری</p></div></div><div className="settings-fields">
          <label>نام و نام خانوادگی<input value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})} required maxLength={80}/></label>
          <label>ایمیل<input type="email" value={profile.email} onChange={e=>setProfile({...profile,email:e.target.value})} required/></label>
          <label>شماره تماس<input inputMode="tel" value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})} placeholder="09xxxxxxxxx"/></label>
          <label>کد ملی <input inputMode="numeric" value={profile.nationalId} onChange={e=>setProfile({...profile,nationalId:e.target.value})} placeholder="اختیاری"/></label>
        </div><p className="settings-hint">تغییرات پروفایل در این نسخه به‌صورت محلی ذخیره می‌شوند و هنوز به حساب احراز هویت متصل نیستند.</p></article>
        <article className="settings-card"><div className="settings-card-title"><span><Palette/></span><div><h2>ظاهر و زبان</h2><p>تنظیم تجربه بصری و جهت نمایش</p></div></div><div className="settings-choice-row"><div><b>زبان سامانه</b><small>فارسی راست‌چین یا انگلیسی چپ‌چین</small></div><div className="settings-segments"><button type="button" className={language==='fa'?'selected':''} onClick={()=>setLanguage('fa')}>فارسی</button><button type="button" className={language==='en'?'selected':''} onClick={()=>setLanguage('en')}>English</button></div></div><div className="settings-choice-row"><div><b>پوسته رنگی</b><small>انتخاب حالت روشن یا تاریک</small></div><div className="settings-segments"><button type="button" className={theme==='light'?'selected':''} onClick={()=>setTheme('light')}>روشن</button><button type="button" className={theme==='dark'?'selected':''} onClick={()=>setTheme('dark')}>تاریک</button></div></div><div className="settings-choice-row"><div><b>نوع تقویم</b><small>تقویم پیش‌فرض برای نمایش تاریخ‌ها</small></div><div className="settings-segments"><button type="button" className={calendar==='jalali'?'selected':''} onClick={()=>setCalendar('jalali')}>شمسی</button><button type="button" className={calendar==='gregorian'?'selected':''} onClick={()=>setCalendar('gregorian')}>میلادی</button></div></div></article>
        <article className="settings-card"><div className="settings-card-title"><span><Bell/></span><div><h2>مدیریت اعلان‌ها</h2><p>انتخاب رویدادهایی که مایل به دریافت اعلان آن‌ها هستید</p></div></div><div className="settings-toggles">{[['appointment','یادآوری نوبت و تغییر زمان'],['payments','رسیدها و وضعیت پرداخت'],['prescriptions','نسخه‌های جدید و تمدید'],['laboratory','آماده شدن جواب آزمایش'],['marketing','خبرها و پیشنهادهای سامانه'],['email','دریافت از طریق ایمیل'],['sms','دریافت پیامک']].map(([key,label])=><label className="settings-toggle" key={key}><span>{label}</span><input type="checkbox" checked={Boolean(notices[key])} onChange={()=>toggleNotice(key)}/><i/></label>)}</div></article>
      </section>
      <aside className="settings-side">
        <article className="settings-card"><div className="settings-card-title"><span><ShieldCheck/></span><div><h2>امنیت حساب</h2><p>ترجیحات امنیتی نمایشی</p></div></div><label className="settings-toggle"><span>هشدار ورود جدید</span><input type="checkbox" checked={Boolean(security.sessionAlerts)} onChange={()=>toggleSecurity('sessionAlerts')}/><i/></label><label className="settings-toggle"><span>تأیید دومرحله‌ای (نمایشی)</span><input type="checkbox" checked={Boolean(security.twoFactor)} onChange={()=>toggleSecurity('twoFactor')}/><i/></label><p className="settings-hint">فعال‌سازی واقعی احراز هویت دومرحله‌ای پس از راه‌اندازی Backend و سرویس پیامک/ایمیل انجام می‌شود.</p></article>
        <article className="settings-card settings-account"><LockKeyhole size={22}/><h3>حساب کاربری</h3><p>{user?.email}</p><small>شناسه: {user?.id||'—'} · نقش: {user?.role||'—'}</small><div className="settings-account-note"><CheckCircle2 size={16}/> نشست نمایشی فعال است</div></article>
      </aside>
      <div className="settings-savebar">{saved&&<span><CheckCircle2 size={17}/> تنظیمات در مرورگر ذخیره شد.</span>}<button className="btn btn-primary" type="submit"><Save size={16}/> ذخیره تنظیمات</button></div>
    </form>
  </div></main>;
}
