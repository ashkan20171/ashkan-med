import { useAuth } from '../../context/AuthContext';
import { accessService } from '../../services/accessService';
export default function ProtectedRoute({ roles, moduleId, action = 'view', branchId, navigate, children }) {
  const { user, isAuthenticated } = useAuth();
  const resolved = user ? accessService.resolveUser(user) : null;
  if (!isAuthenticated) return <AccessMessage title="برای ادامه وارد شوید" description="این بخش فقط برای کاربران واردشده در دسترس است." action="ورود به حساب" onAction={() => navigate('/login')} />;
  if (resolved && resolved.active === false) return <AccessMessage title="حساب غیرفعال است" description="دسترسی این حساب توسط مدیر سامانه غیرفعال شده است." action="بازگشت به صفحه اصلی" onAction={() => navigate('/')} />;
  if (roles && !roles.includes(user.role)) return <AccessMessage title="دسترسی مجاز نیست" description="نقش حساب شما اجازه مشاهده این بخش را ندارد." action="بازگشت به صفحه اصلی" onAction={() => navigate('/')} />;
  if (moduleId && !accessService.can(user, moduleId, action, branchId)) return <AccessMessage title="مجوز کافی ندارید" description="نقش یا محدوده شعب حساب شما اجازه انجام این عملیات را نمی‌دهد." action="بازگشت به صفحه اصلی" onAction={() => navigate('/')} />;
  return children;
}
function AccessMessage({ title, description, action, onAction }) { return <main className="system-page"><section className="system-card"><span className="system-symbol">✓</span><h1>{title}</h1><p>{description}</p><button className="btn btn-primary" onClick={onAction}>{action}</button></section></main>; }
