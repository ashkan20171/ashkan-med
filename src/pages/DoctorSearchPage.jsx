import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpDown, BadgeCheck, CalendarDays, Check, ChevronDown, Clock3, Heart, MapPin, Search, SlidersHorizontal, Star, Stethoscope, Video, X } from 'lucide-react';
import { doctors } from '../data/mockData';

const catalog = [
  { ...doctors[0], city: 'تهران', clinic: 'کلینیک مهر', mode: ['حضوری', 'آنلاین'], next: 'امروز، ۱۶:۳۰', priceValue: 450000, score: 4.9, count: 128, specialtyKey: 'قلب و عروق' },
  { ...doctors[1], city: 'تهران', clinic: 'مرکز سلامت آریا', mode: ['حضوری'], next: 'امروز، ۱۷:۰۰', priceValue: 380000, score: 4.8, count: 96, specialtyKey: 'پوست و مو' },
  { ...doctors[2], city: 'هامبورگ', clinic: 'مرکز پزشکی اشکان', mode: ['حضوری', 'آنلاین'], next: 'فردا، ۱۰:۰۰', priceValue: 520000, score: 5, count: 84, specialtyKey: 'مغز و اعصاب' },
  { id: 4, name: 'دکتر نیما فرهمند', specialty: 'متخصص قلب و عروق', specialtyKey: 'قلب و عروق', rating: '۴.۷', reviews: 73, experience: '۸ سال تجربه', price: '۴۲۰,۰۰۰', priceValue: 420000, available: 'فردا، ۱۲:۰۰', next: 'فردا، ۱۲:۰۰', initials: 'ن‌ف', color: 'blue', city: 'هامبورگ', clinic: 'کلینیک مهر', mode: ['آنلاین'], score: 4.7, count: 73 },
  { id: 5, name: 'دکتر لیلا کریمی', specialty: 'متخصص پوست و مو', specialtyKey: 'پوست و مو', rating: '۴.۹', reviews: 154, experience: '۱۱ سال تجربه', price: '۴۸۰,۰۰۰', priceValue: 480000, available: 'پس‌فردا، ۰۹:۳۰', next: 'پس‌فردا، ۰۹:۳۰', initials: 'ل‌ک', color: 'rose', city: 'تهران', clinic: 'کلینیک سپید', mode: ['حضوری', 'آنلاین'], score: 4.9, count: 154 },
];
const money = n => new Intl.NumberFormat('fa-IR').format(n) + ' تومان';
export default function DoctorSearchPage({ navigate }) {
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('all');
  const [city, setCity] = useState('all');
  const [mode, setMode] = useState('all');
  const [minRating, setMinRating] = useState('0');
  const [maxPrice, setMaxPrice] = useState('1000000');
  const [sort, setSort] = useState('recommended');
  const [favorites, setFavorites] = useState([]);
  const [compare, setCompare] = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('fa');
    const rows = catalog.filter(d => (!q || `${d.name} ${d.specialty} ${d.clinic} ${d.city}`.toLocaleLowerCase('fa').includes(q)) && (specialty === 'all' || d.specialtyKey === specialty) && (city === 'all' || d.city === city) && (mode === 'all' || d.mode.includes(mode)) && d.score >= Number(minRating) && d.priceValue <= Number(maxPrice));
    return rows.sort((a,b) => sort === 'priceAsc' ? a.priceValue-b.priceValue : sort === 'rating' ? b.score-a.score : sort === 'availability' ? a.id-b.id : b.count-a.count);
  }, [query, specialty, city, mode, minRating, maxPrice, sort]);
  const toggleCompare = id => setCompare(current => current.includes(id) ? current.filter(x => x !== id) : current.length < 3 ? [...current,id] : current);
  const compared = catalog.filter(d => compare.includes(d.id));
  return <main className="doctor-search-page" dir="rtl">
    <header className="system-topbar"><button className="btn btn-ghost small" onClick={() => navigate('/')}>بازگشت به خانه</button><div className="clinic-top-title"><Stethoscope size={21}/><strong>جستجوی پزشک</strong></div><span className="muted">Ashkan Med</span></header>
    <section className="doctor-search-wrap">
      <div className="doctor-search-hero"><span className="eyebrow">FIND YOUR SPECIALIST</span><h1>پزشک مناسب خود را پیدا کنید</h1><p>تخصص، شهر و نوع ویزیت را انتخاب کنید و پزشکان را با هم مقایسه کنید.</p>
        <label className="doctor-main-search"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="نام پزشک، تخصص، کلینیک یا شهر را جستجو کنید..."/><button onClick={()=>setQuery('')} aria-label="پاک کردن جستجو"><X size={17}/></button></label>
      </div>
      <div className="doctor-search-layout">
        <aside className={`doctor-filter-panel ${filtersOpen?'open':''}`}><div className="doctor-filter-head"><strong><SlidersHorizontal size={17}/> فیلترهای جستجو</strong><button className="btn btn-ghost small" onClick={()=>{setSpecialty('all');setCity('all');setMode('all');setMinRating('0');setMaxPrice('1000000');}}>پاک کردن</button></div>
          <label>تخصص پزشکی<select value={specialty} onChange={e=>setSpecialty(e.target.value)}><option value="all">همه تخصص‌ها</option>{['قلب و عروق','پوست و مو','مغز و اعصاب'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>شهر<select value={city} onChange={e=>setCity(e.target.value)}><option value="all">همه شهرها</option><option>تهران</option><option>هامبورگ</option></select></label>
          <label>نوع ویزیت<select value={mode} onChange={e=>setMode(e.target.value)}><option value="all">حضوری و آنلاین</option><option>حضوری</option><option>آنلاین</option></select></label>
          <label>حداقل امتیاز<select value={minRating} onChange={e=>setMinRating(e.target.value)}><option value="0">بدون محدودیت</option><option value="4">۴ به بالا</option><option value="4.5">۴.۵ به بالا</option><option value="4.8">۴.۸ به بالا</option></select></label>
          <label>حداکثر هزینه ویزیت<select value={maxPrice} onChange={e=>setMaxPrice(e.target.value)}><option value="1000000">بدون محدودیت</option><option value="400000">۴۰۰ هزار تومان</option><option value="450000">۴۵۰ هزار تومان</option><option value="500000">۵۰۰ هزار تومان</option></select></label>
        </aside>
        <section className="doctor-results"><div className="doctor-results-head"><div><strong>{filtered.length.toLocaleString('fa-IR')} پزشک پیدا شد</strong><small>نتایج بر اساس فیلترهای انتخابی شما</small></div><div className="doctor-result-tools"><button className="btn btn-ghost small mobile-filter" onClick={()=>setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={15}/> فیلترها</button><label><ArrowUpDown size={15}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">پیشنهادی</option><option value="rating">بالاترین امتیاز</option><option value="priceAsc">ارزان‌ترین</option><option value="availability">نوبت نزدیک‌تر</option></select></label></div></div>
          <div className="doctor-result-list">{filtered.map(d=><article className="doctor-result-card" key={d.id}><div className={`doctor-result-avatar ${d.color}`}>{d.initials}</div><div className="doctor-result-info"><div className="doctor-result-name"><h2>{d.name}</h2><BadgeCheck size={17}/></div><p>{d.specialty} · {d.experience}</p><div className="doctor-result-meta"><span><Star size={14} fill="currentColor"/> {d.score.toLocaleString('fa-IR')} <small>({d.count.toLocaleString('fa-IR')} نظر)</small></span><span><MapPin size={14}/>{d.city} · {d.clinic}</span></div><div className="doctor-mode-tags">{d.mode.map(m=><span key={m}>{m==='آنلاین'?<Video size={12}/>:<MapPin size={12}/>} {m}</span>)}</div></div><div className="doctor-result-side"><div><small>هزینه ویزیت</small><strong>{money(d.priceValue)}</strong></div><div className="doctor-next-slot"><CalendarDays size={14}/><span>اولین نوبت: <b>{d.next}</b></span></div><div className="doctor-card-actions"><button className={`icon-btn ${favorites.includes(d.id)?'favorite-active':''}`} title="علاقه‌مندی" onClick={()=>setFavorites(v=>v.includes(d.id)?v.filter(x=>x!==d.id):[...v,d.id])}><Heart size={17} fill={favorites.includes(d.id)?'currentColor':'none'}/></button><button className={`btn btn-ghost small ${compare.includes(d.id)?'selected-compare':''}`} onClick={()=>toggleCompare(d.id)}>{compare.includes(d.id)?<Check size={14}/>:null} مقایسه</button><button className="btn btn-primary small" onClick={()=>navigate('/login')}>رزرو نوبت <ArrowLeft size={14}/></button></div></div></article>)}
          {filtered.length===0&&<div className="doctor-no-results"><Search size={30}/><strong>پزشکی با این مشخصات پیدا نشد</strong><span>فیلترها را تغییر دهید یا جستجوی دیگری انجام دهید.</span><button className="btn btn-ghost small" onClick={()=>{setQuery('');setSpecialty('all');setCity('all');setMode('all');setMinRating('0');setMaxPrice('1000000');}}>حذف همه فیلترها</button></div>}</div>
          {compare.length>0&&<div className="compare-dock"><span>{compare.length.toLocaleString('fa-IR')} پزشک برای مقایسه انتخاب شده</span><button className="btn btn-primary small" onClick={()=>setShowCompare(true)}>مقایسه پزشکان</button><button className="icon-btn" onClick={()=>setCompare([])} aria-label="پاک کردن مقایسه"><X size={16}/></button></div>}
        </section>
      </div>
    </section>
    {showCompare&&<div className="clinic-overlay" onMouseDown={e=>e.target===e.currentTarget&&setShowCompare(false)}><section className="clinic-modal doctor-compare-modal"><div className="clinic-modal-head"><div><span className="eyebrow">DOCTOR COMPARISON</span><h2>مقایسه پزشکان</h2><p>اطلاعات پزشکان انتخاب‌شده را کنار هم بررسی کنید.</p></div><button className="icon-btn" onClick={()=>setShowCompare(false)}><X/></button></div><div className="doctor-compare-grid">{compared.map(d=><article key={d.id}><div className={`doctor-result-avatar ${d.color}`}>{d.initials}</div><h3>{d.name}</h3><p>{d.specialty}</p><dl><div><dt>امتیاز</dt><dd>★ {d.score}</dd></div><div><dt>هزینه</dt><dd>{money(d.priceValue)}</dd></div><div><dt>شهر</dt><dd>{d.city}</dd></div><div><dt>اولین نوبت</dt><dd>{d.next}</dd></div><div><dt>نوع ویزیت</dt><dd>{d.mode.join('، ')}</dd></div></dl><button className="btn btn-primary small" onClick={()=>{setShowCompare(false);navigate('/login')}}>رزرو نوبت</button></article>)}</div></section></div>}
  </main>;
}
