import { useMemo, useState } from 'react';
import { ArrowLeft, Building2, Clock3, LocateFixed, MapPin, Navigation, Phone, Search, Stethoscope } from 'lucide-react';

const centers = [
  { id: 1, name: 'مرکز درمانی اشکان', city: 'هامبورگ', address: 'Mönckebergstraße 7, Hamburg', lat: 53.5507, lon: 10.0014, specialty: 'عمومی، قلب، پوست', hours: 'شنبه تا پنجشنبه، ۸ تا ۲۰', phone: '+49 40 555 0101', distance: 1.2 },
  { id: 2, name: 'کلینیک سلامت آلتونا', city: 'هامبورگ', address: 'Große Bergstraße 160, Hamburg', lat: 53.5518, lon: 9.9356, specialty: 'ارتوپدی، فیزیوتراپی', hours: 'دوشنبه تا جمعه، ۹ تا ۱۸', phone: '+49 40 555 0102', distance: 3.8 },
  { id: 3, name: 'کلینیک تخصصی اِلْبه', city: 'هامبورگ', address: 'Martinistraße 52, Hamburg', lat: 53.5897, lon: 9.9772, specialty: 'داخلی، مغز و اعصاب', hours: 'دوشنبه تا شنبه، ۸ تا ۱۷', phone: '+49 40 555 0103', distance: 5.1 },
  { id: 4, name: 'مرکز پزشکی وانْدْسبِک', city: 'هامبورگ', address: 'Wandsbeker Marktstraße 1, Hamburg', lat: 53.5728, lon: 10.0672, specialty: 'زنان، کودکان، عمومی', hours: 'دوشنبه تا جمعه، ۸ تا ۱۹', phone: '+49 40 555 0104', distance: 6.4 },
];

export default function MapPage({ navigate }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(centers[0]);
  const [userLocation, setUserLocation] = useState(null);
  const [locationState, setLocationState] = useState('idle');
  const [error, setError] = useState('');
  const visible = useMemo(() => centers.filter((c) => `${c.name} ${c.address} ${c.specialty}`.toLowerCase().includes(query.toLowerCase())), [query]);
  const center = userLocation || { lat: selected.lat, lon: selected.lon };
  const bbox = `${center.lon - 0.045}%2C${center.lat - 0.025}%2C${center.lon + 0.045}%2C${center.lat + 0.025}`;
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${selected.lat}%2C${selected.lon}`;
  const locate = () => {
    if (!navigator.geolocation) { setError('مرورگر شما از موقعیت‌یابی پشتیبانی نمی‌کند.'); return; }
    setLocationState('loading'); setError('');
    navigator.geolocation.getCurrentPosition((position) => { setUserLocation({ lat: position.coords.latitude, lon: position.coords.longitude }); setLocationState('success'); }, () => { setLocationState('error'); setError('دسترسی به موقعیت مکانی ممکن نشد. مجوز Location مرورگر را بررسی کنید.'); }, { enableHighAccuracy: true, timeout: 10000 });
  };
  const directions = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${center.lat}%2C${center.lon}%3B${selected.lat}%2C${selected.lon}`;
  return <main className="system-page map-page" dir="rtl">
    <header className="system-topbar"><button className="btn btn-ghost small" onClick={() => navigate('/')}><ArrowLeft size={16}/> بازگشت</button><div className="map-top-title"><MapPin size={21}/><strong>نقشه و مراکز درمانی</strong></div><span className="muted">Ashkan Med</span></header>
    <section className="map-content">
      <div className="map-heading"><div><span className="eyebrow">MAPS & GEOLOCATION</span><h1>پزشکان و کلینیک‌های اطراف</h1><p>مراکز درمانی را روی نقشه پیدا کنید و مسیر دسترسی را ببینید.</p></div><button className="btn btn-primary" onClick={locate} disabled={locationState === 'loading'}><LocateFixed size={17}/>{locationState === 'loading' ? 'در حال دریافت موقعیت…' : 'موقعیت من'}</button></div>
      {error && <div className="clinic-error">{error}</div>}
      {userLocation && <div className="map-location-note"><LocateFixed size={16}/> موقعیت شما دریافت شد. برای حفظ حریم خصوصی، مختصات فقط در همین صفحه استفاده می‌شود.</div>}
      <div className="map-layout">
        <aside className="map-sidebar"><label className="clinic-search"><Search size={17}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجوی کلینیک یا تخصص…"/></label><div className="map-result-count">{visible.length.toLocaleString('fa-IR')} مرکز درمانی</div>
          <div className="map-center-list">{visible.map((clinic) => <button key={clinic.id} className={`map-center-card ${selected.id === clinic.id ? 'selected' : ''}`} onClick={() => setSelected(clinic)}><span className="map-center-icon"><Building2 size={20}/></span><span className="map-center-main"><strong>{clinic.name}</strong><small><MapPin size={13}/>{clinic.address}</small><small><Stethoscope size={13}/>{clinic.specialty}</small><small><Clock3 size={13}/>{clinic.hours}</small></span><span className="map-distance">{clinic.distance.toLocaleString('fa-IR')} km</span></button>)}{visible.length === 0 && <div className="clinic-empty">مرکزی با این مشخصات پیدا نشد.</div>}</div>
        </aside>
        <section className="map-main"><div className="map-frame-wrap"><iframe title="نقشه مراکز درمانی Ashkan Med" src={mapUrl} loading="lazy" referrerPolicy="no-referrer"/><a className="map-open-link" href={`https://www.openstreetmap.org/?mlat=${selected.lat}&mlon=${selected.lon}#map=14/${selected.lat}/${selected.lon}`} target="_blank" rel="noreferrer">مشاهده نقشه بزرگ‌تر <Navigation size={14}/></a></div>
          <article className="map-selected-card"><div className="map-selected-icon"><Building2 size={23}/></div><div className="map-selected-info"><span className="eyebrow">مرکز انتخاب‌شده</span><h2>{selected.name}</h2><p><MapPin size={14}/>{selected.address}</p><p><Phone size={14}/>{selected.phone}</p><p><Stethoscope size={14}/>{selected.specialty}</p></div><a className="btn btn-primary" href={directions} target="_blank" rel="noreferrer"><Navigation size={16}/> مسیریابی</a></article>
          <p className="map-disclaimer">مراکز و اطلاعات این صفحه داده‌های نمونه هستند. فاصله‌ها تقریبی‌اند و برای استفاده واقعی باید از داده‌های تأییدشده کلینیک‌ها و سرویس مسیریابی معتبر استفاده شود.</p>
        </section>
      </div>
    </section>
  </main>;
}
