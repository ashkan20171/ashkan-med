import { useState } from 'react';
import { HeartPulse, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode = 'login', navigate }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('patient@ashkanmed.local');
  const [password, setPassword] = useState('demo123');
  const [role, setRole] = useState('patient');
  const [error, setError] = useState('');
  const submit = (event) => {
    event.preventDefault();
    try { signIn({ email, password, role }); navigate(role === 'admin' ? '/admin' : `/${role}`); }
    catch (err) { setError(err.message || 'ورود انجام نشد.'); }
  };
  return <main className="system-page"><section className="system-card auth-card"><a className="brand auth-brand" href="#/"><span className="brand-mark"><HeartPulse/></span><span>Ashkan<span className="brand-light">Med</span><small>سلامت، نزدیک‌تر از همیشه</small></span></a><span className="eyebrow">حساب کاربری</span><h1>{mode === 'register' ? 'ایجاد حساب آزمایشی' : 'خوش آمدید'}</h1><p>برای مشاهده تجربه نمایشی، اطلاعات زیر را تکمیل کنید.</p><form className="system-form" onSubmit={submit}><label>ایمیل<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label><label>گذرواژه<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={4}/></label><label>ورود به عنوان<select value={role} onChange={e=>setRole(e.target.value)}><option value="patient">بیمار</option><option value="doctor">پزشک</option><option value="staff">منشی</option><option value="admin">مدیر</option></select></label>{error&&<p className="form-error">{error}</p>}<button className="btn btn-primary" type="submit">{mode === 'register' ? 'ساخت حساب نمایشی' : 'ورود به سامانه'} <ArrowLeft size={16}/></button></form><small className="demo-hint">این ورود صرفاً نمایشی است و احراز هویت واقعی در فاز بک‌اند انجام می‌شود.</small><button className="text-link auth-back" onClick={()=>navigate('/')}>بازگشت به صفحه اصلی</button></section></main>;
}
