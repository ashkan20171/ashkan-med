import { useMemo, useState } from 'react';
import { CalendarDays, Clock3, Plus, Save, Trash2, Stethoscope } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { addClosedDate, getDoctorSchedule, removeClosedDate, saveDoctorSchedule, WEEKDAYS } from '../services/doctorScheduleService';
import { getAppointments } from '../services/appointmentService';

export default function DoctorSchedulePage({ navigate }) {
  const { user } = useAuth();
  const doctor = user?.role === 'admin' ? 'دکتر نمونه' : user?.name;
  const [schedule, setSchedule] = useState(() => getDoctorSchedule(doctor));
  const [closedDate, setClosedDate] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const appointments = useMemo(() => getAppointments().filter(item => item.doctor === doctor && item.status !== 'لغو شده'), [doctor]);
  const update = (key, value) => setSchedule(current => ({ ...current, [key]: value }));
  const toggleDay = day => update('days', schedule.days.includes(day) ? schedule.days.filter(item => item !== day) : [...schedule.days, day]);
  const save = event => {
    event.preventDefault(); setError(''); setNotice('');
    try { setSchedule(saveDoctorSchedule(doctor, schedule)); setNotice('برنامه کاری با موفقیت ذخیره شد. زمان‌های نوبت‌دهی بر اساس این برنامه محاسبه می‌شوند.'); }
    catch (exception) { setError(exception.message); }
  };
  const addDate = () => { if (!closedDate) return; const next = addClosedDate(doctor, closedDate); setSchedule(next); setClosedDate(''); };
  const removeDate = date => setSchedule(removeClosedDate(doctor, date));
  return <main className="staff-dashboard container doctor-schedule-page">
    <header className="staff-header"><div><span className="eyebrow">ASHKAN MED · WORKING HOURS</span><h1>برنامه کاری پزشک</h1><p>روزها، ساعت‌های ویزیت، زمان استراحت و تعطیلات را مدیریت کنید.</p></div><div className="staff-actions"><button className="btn btn-ghost" onClick={() => navigate(`/${user?.role || 'doctor'}`)}>بازگشت به پنل</button></div></header>
    <section className="staff-stats"><article className="staff-stat"><span><CalendarDays/></span><strong>{schedule.days.length}</strong><small>روز کاری در هفته</small></article><article className="staff-stat"><span><Clock3/></span><strong>{schedule.duration} دقیقه</strong><small>مدت هر ویزیت</small></article><article className="staff-stat"><span><Stethoscope/></span><strong>{appointments.length}</strong><small>نوبت فعال ثبت‌شده</small></article><article className="staff-stat"><span><CalendarDays/></span><strong>{schedule.closedDates.length}</strong><small>تعطیلات ثبت‌شده</small></article></section>
    <form className="staff-form" onSubmit={save}>
      <div className="section-heading"><div><span className="eyebrow">WEEKLY AVAILABILITY</span><h2>تنظیمات هفتگی</h2></div></div>
      <div className="schedule-days">{WEEKDAYS.map(day => <label key={day.value} className={schedule.days.includes(day.value) ? 'schedule-day selected' : 'schedule-day'}><input type="checkbox" checked={schedule.days.includes(day.value)} onChange={() => toggleDay(day.value)}/><span>{day.label}</span></label>)}</div>
      <div className="staff-form-grid schedule-fields">
        <label>شروع ساعت کاری<input type="time" required value={schedule.start} onChange={e=>update('start',e.target.value)}/></label>
        <label>پایان ساعت کاری<input type="time" required value={schedule.end} onChange={e=>update('end',e.target.value)}/></label>
        <label>شروع استراحت<input type="time" value={schedule.breakStart || ''} onChange={e=>update('breakStart',e.target.value)}/></label>
        <label>پایان استراحت<input type="time" value={schedule.breakEnd || ''} onChange={e=>update('breakEnd',e.target.value)}/></label>
        <label>مدت هر ویزیت<select value={schedule.duration} onChange={e=>update('duration',Number(e.target.value))}><option value="15">۱۵ دقیقه</option><option value="20">۲۰ دقیقه</option><option value="30">۳۰ دقیقه</option><option value="45">۴۵ دقیقه</option><option value="60">۶۰ دقیقه</option></select></label>
        <label>ظرفیت هر بازه<input type="number" min="1" max="10" value={schedule.capacity} onChange={e=>update('capacity',Number(e.target.value))}/></label>
      </div>
      <div className="schedule-preview"><b>پیش‌نمایش ساعت‌های هر روز کاری</b><div>{previewSlots(schedule).map(time=><span key={time}>{time}</span>)}</div><small>بازه‌های هم‌پوشان با زمان استراحت به‌صورت خودکار حذف می‌شوند.</small></div>
      {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-success" role="status">{notice}</p>}
      <button className="btn btn-primary" type="submit"><Save size={17}/> ذخیره برنامه کاری</button>
    </form>
    <section className="staff-list schedule-holidays"><div className="staff-list-head"><div><span className="eyebrow">EXCEPTIONS</span><h2>تعطیلات و روزهای غیرکاری</h2></div></div><p>برای روزهایی که به‌صورت استثنایی امکان پذیرش بیمار ندارید، تاریخ را اضافه کنید.</p><div className="schedule-holiday-add"><input type="date" min={new Date().toISOString().slice(0,10)} value={closedDate} onChange={e=>setClosedDate(e.target.value)}/><button type="button" className="btn btn-primary" onClick={addDate} disabled={!closedDate}><Plus size={16}/> افزودن تعطیلی</button></div>{schedule.closedDates.length ? <ul>{[...schedule.closedDates].sort().map(date=><li key={date}><span>{date}</span><button type="button" className="icon-btn" aria-label={`حذف تعطیلی ${date}`} onClick={()=>removeDate(date)}><Trash2 size={16}/></button></li>)}</ul> : <div className="empty-state"><CalendarDays/><p>هنوز تعطیلی استثنایی ثبت نشده است.</p></div>}</section>
    <div className="portal-footnote">تنظیمات این نسخه در مرورگر ذخیره می‌شود. ظرفیت چندنفره و اعمال قطعی محدودیت‌ها بین دستگاه‌ها پس از اتصال Backend و پایگاه داده انجام خواهد شد.</div>
  </main>;
}
function previewSlots(schedule) {
  const start = toMinutes(schedule.start), end = toMinutes(schedule.end), pauseStart = schedule.breakStart ? toMinutes(schedule.breakStart) : -1, pauseEnd = schedule.breakEnd ? toMinutes(schedule.breakEnd) : -1;
  const slots = []; const duration = Number(schedule.duration);
  if (!duration || start >= end) return slots;
  for (let time = start; time + duration <= end; time += duration) if (!(pauseStart >= 0 && time < pauseEnd && time + duration > pauseStart)) slots.push(`${String(Math.floor(time/60)).padStart(2,'0')}:${String(time%60).padStart(2,'0')}`);
  return slots;
}
function toMinutes(value='00:00') { const [hours, minutes] = value.split(':').map(Number); return hours*60+minutes; }
