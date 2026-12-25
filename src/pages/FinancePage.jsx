import { useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowRight, BadgeCheck, CreditCard, Wallet, ReceiptText, ShieldCheck, Search, X } from 'lucide-react';
import { financeService } from '../services/financeService';

const money = (value) => new Intl.NumberFormat('fa-IR').format(value) + ' تومان';
export default function FinancePage({ navigate }) {
  const [transactions, setTransactions] = useState(() => financeService.list());
  const [wallet, setWallet] = useState(() => financeService.wallet());
  const [query, setQuery] = useState('');
  const [showPay, setShowPay] = useState(false);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ title: 'ویزیت پزشک', doctor: 'دکتر نیما فرهمند', amount: '550000', method: 'پرداخت آنلاین' });
  const total = transactions.filter((item) => item.status === 'موفق').reduce((sum, item) => sum + item.amount, 0);
  const filtered = useMemo(() => transactions.filter((item) => `${item.id} ${item.title} ${item.doctor}`.toLowerCase().includes(query.toLowerCase())), [transactions, query]);
  const submit = (event) => {
    event.preventDefault();
    try {
      financeService.pay(form);
      setTransactions(financeService.list()); setWallet(financeService.wallet()); setShowPay(false);
      setNotice('پرداخت آزمایشی با موفقیت ثبت شد.');
    } catch (error) { setNotice(error.message); }
  };
  const exportCsv = () => {
    const rows = [['شناسه','عنوان','پزشک','تاریخ','مبلغ','روش','وضعیت'], ...transactions.map((t) => [t.id,t.title,t.doctor,t.date,t.amount,t.method,t.status])];
    const csv = '\ufeff' + rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"','""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'ashkan-med-transactions.csv'; link.click(); URL.revokeObjectURL(url);
  };
  return <main className="system-page finance-page"><section className="finance-shell">
    <header className="finance-header"><a className="brand" href="#/"><span className="brand-mark">♥</span><span>Ashkan<span className="brand-light">Med</span><small>امور مالی و پرداخت</small></span></a><button className="btn btn-ghost" onClick={() => navigate('/patient')}><ArrowRight size={16}/> بازگشت به پنل</button></header>
    <div className="finance-hero"><div><span className="eyebrow">PAYMENTS & FINANCE</span><h1>کیف پول و تراکنش‌ها</h1><p>پرداخت‌ها و رسیدهای آزمایشی خود را در یک نگاه مدیریت کنید.</p></div><div className="finance-hero-icon"><Wallet size={38}/></div></div>
    <div className="finance-notice"><ShieldCheck size={19}/><span><b>محیط آزمایشی</b><small>هیچ پرداخت بانکی واقعی انجام نمی‌شود و اطلاعات کارت بانکی دریافت نمی‌کنیم.</small></span></div>
    <div className="finance-stats"><article><span><Wallet/></span><small>موجودی کیف پول</small><b>{money(wallet)}</b></article><article><span><CreditCard/></span><small>پرداخت‌های موفق</small><b>{money(total)}</b></article><article><span><ReceiptText/></span><small>تعداد تراکنش‌ها</small><b>{new Intl.NumberFormat('fa-IR').format(transactions.length)}</b></article></div>
    <div className="finance-actions"><button className="btn btn-primary" onClick={() => {setShowPay(true);setNotice('');}}><CreditCard size={16}/> ثبت پرداخت آزمایشی</button><button className="btn btn-ghost" onClick={exportCsv}><ArrowDownToLine size={16}/> خروجی CSV</button></div>
    {showPay && <form className="finance-form" onSubmit={submit}><div className="finance-form-title"><h2>ثبت پرداخت جدید</h2><button type="button" className="record-delete" onClick={() => setShowPay(false)} aria-label="بستن"><X size={17}/></button></div><label>عنوان پرداخت<input required value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})}/></label><label>نام پزشک<input required value={form.doctor} onChange={(e)=>setForm({...form,doctor:e.target.value})}/></label><label>مبلغ (تومان)<input required type="number" min="1" value={form.amount} onChange={(e)=>setForm({...form,amount:e.target.value})}/></label><label>روش پرداخت<select value={form.method} onChange={(e)=>setForm({...form,method:e.target.value})}><option>پرداخت آنلاین</option><option>پرداخت حضوری</option><option>کیف پول</option></select></label><div className="finance-form-foot"><small>پرداخت صرفاً در مرورگر شبیه‌سازی می‌شود.</small><button className="btn btn-primary" type="submit">تأیید پرداخت</button></div></form>}
    {notice && <div className="finance-toast" role="status">{notice}</div>}
    <section className="finance-transactions"><div className="finance-list-head"><div><h2>تاریخچه تراکنش‌ها</h2><p>سوابق پرداخت ذخیره‌شده در این مرورگر</p></div><label className="finance-search"><Search size={16}/><input placeholder="جستجوی شناسه یا پزشک" value={query} onChange={(e)=>setQuery(e.target.value)}/></label></div><div className="finance-table-wrap"><table className="finance-table"><thead><tr><th>شناسه</th><th>شرح</th><th>تاریخ</th><th>مبلغ</th><th>روش</th><th>وضعیت</th></tr></thead><tbody>{filtered.map((item)=><tr key={item.id}><td>{item.id}</td><td><b>{item.title}</b><small>{item.doctor}</small></td><td>{item.date}</td><td>{money(item.amount)}</td><td>{item.method}</td><td><span className={`finance-status ${item.status==='موفق'?'success':''}`}>{item.status}</span></td></tr>)}</tbody></table>{filtered.length===0 && <div className="empty-state">تراکنشی مطابق جستجوی شما پیدا نشد.</div>}</div></section>
    <footer className="finance-footer"><BadgeCheck size={15}/> Ashkan Med · نسخه نمایشی امور مالی</footer>
  </section></main>;
}
