import { AuthProvider } from './context/AuthContext';
import { PreferencesProvider, usePreferences } from './context/PreferencesContext';
import { useHashRoute } from './hooks/useHashRoute';
import { useAuth } from './context/AuthContext';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import PortalPage from './pages/PortalPage';
import ReceptionDashboard from './pages/ReceptionDashboard';
import DoctorSchedulePage from './pages/DoctorSchedulePage';
import MedicalRecordsPage from './pages/MedicalRecordsPage';
import FinancePage from './pages/FinancePage';
import MessagingPage from './pages/MessagingPage';
import ClinicsPage from './pages/ClinicsPage';
import ResourcesPage from './pages/ResourcesPage';
import StaffPage from './pages/StaffPage';
import AccessControlPage from './pages/AccessControlPage';
import AuditLogPage from './pages/AuditLogPage';
import SupportPage from './pages/SupportPage';
import ReviewsPage from './pages/ReviewsPage';
import DoctorSearchPage from './pages/DoctorSearchPage';
import MapPage from './pages/MapPage';
import RecommendationsPage from './pages/RecommendationsPage';
import InsurancePage from './pages/InsurancePage';
import PrescriptionsPage from './pages/PrescriptionsPage';
import TelemedicinePage from './pages/TelemedicinePage';
import LaboratoryPage from './pages/LaboratoryPage';
import PharmacyPage from './pages/PharmacyPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import HelpCenterPage from './pages/HelpCenterPage';
import GlobalSearch from './components/common/GlobalSearch';
import ProtectedRoute from './components/common/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';
import { Moon, Sun } from 'lucide-react';
import './styles.css';

function PreferenceControls() {
  const { theme, toggleTheme, language, setLanguage } = usePreferences();
  return <div className="preference-controls"><button className="icon-btn" onClick={toggleTheme} aria-label="تغییر پوسته" title="تغییر پوسته">{theme === 'light' ? <Moon size={17}/> : <Sun size={17}/>}</button><button className="language-switch" onClick={()=>setLanguage(language === 'fa' ? 'en' : 'fa')} aria-label={language === 'fa' ? 'Switch language to English' : 'تغییر زبان به فارسی'}>{language === 'fa' ? 'EN' : 'فا'}</button></div>;
}
function RouteView() {
  const { path, navigate } = useHashRoute();
  const { user, isAuthenticated, signOut } = useAuth();
  if (['/', '/home', '/specialties', '/how', '/footer'].includes(path)) return <><div className="global-preferences"><PreferenceControls/>{isAuthenticated ? <><button className="btn btn-ghost small" onClick={()=>navigate(`/${user.role}`)}>پنل کاربری</button><button className="btn btn-ghost small" onClick={()=>{signOut();navigate('/');}}>خروج</button></> : <button className="btn btn-ghost small" onClick={()=>navigate('/login')}>ورود</button>}</div><HomePage/></>;
  if (path === '/login' || path === '/register') return <><div className="global-preferences"><PreferenceControls/></div><AuthPage mode={path.slice(1)} navigate={navigate}/></>;
  const role = path.slice(1);
  if (path === '/doctors' || path === '/search') return <DoctorSearchPage navigate={navigate}/>;
  if (path === '/map' || path === '/locations') return <MapPage navigate={navigate}/>;
  if (path === '/recommendations' || path === '/assistant') return <RecommendationsPage navigate={navigate}/>;
  if (path === '/insurance') return <ProtectedRoute roles={['patient','doctor','staff','admin']} navigate={navigate}><InsurancePage navigate={navigate}/></ProtectedRoute>;
  if (path === '/prescriptions') return <ProtectedRoute roles={['patient','doctor','admin']} navigate={navigate}><PrescriptionsPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/telemedicine' || path === '/consultations') return <ProtectedRoute roles={['patient','doctor','admin']} navigate={navigate}><TelemedicinePage navigate={navigate}/></ProtectedRoute>;
  if (path === '/laboratory' || path === '/labs') return <ProtectedRoute roles={['patient','doctor','admin']} navigate={navigate}><LaboratoryPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/pharmacy') return <ProtectedRoute roles={['patient','doctor','staff','admin']} navigate={navigate}><PharmacyPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/reports' || path === '/analytics') return <ProtectedRoute roles={['patient','doctor','staff','admin']} moduleId="reports" navigate={navigate}><ReportsPage/></ProtectedRoute>;
  if (path === '/settings' || path === '/preferences') return <ProtectedRoute roles={['patient','doctor','staff','admin']} moduleId="settings" navigate={navigate}><SettingsPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/help' || path === '/support' || path === '/faq') return <HelpCenterPage navigate={navigate}/>;
  if (path === '/schedule' || path === '/doctor-schedule') return <ProtectedRoute roles={['doctor','admin']} moduleId="appointments" navigate={navigate}><DoctorSchedulePage navigate={navigate}/></ProtectedRoute>;
  if (path === '/clinics') return <ProtectedRoute roles={['admin']} moduleId="clinics" navigate={navigate}><ClinicsPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/resources' || path === '/rooms') return <ProtectedRoute roles={['admin','staff']} moduleId="resources" navigate={navigate}><ResourcesPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/staff' || path === '/employees' || path === '/hr') return <ProtectedRoute roles={['admin']} moduleId="staff" navigate={navigate}><StaffPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/access' || path === '/permissions' || path === '/roles') return <ProtectedRoute roles={['admin']} moduleId="settings" navigate={navigate}><AccessControlPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/audit' || path === '/activity-log' || path === '/audit-logs') return <ProtectedRoute roles={['admin']} moduleId="settings" navigate={navigate}><AuditLogPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/support' || path === '/tickets' || path === '/helpdesk') return <ProtectedRoute roles={['patient','doctor','staff','admin']} navigate={navigate}><SupportPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/reviews') return <ProtectedRoute roles={['patient','doctor','admin']} navigate={navigate}><ReviewsPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/messages') return <ProtectedRoute roles={['patient','doctor','staff','admin']} navigate={navigate}><MessagingPage navigate={navigate}/></ProtectedRoute>;
  if (path === '/billing') return <ProtectedRoute roles={['patient','doctor','staff','admin']} navigate={navigate}><FinancePage navigate={navigate}/></ProtectedRoute>;
  if (path === '/records') return <ProtectedRoute roles={['patient','doctor','admin']} navigate={navigate}><MedicalRecordsPage navigate={navigate}/></ProtectedRoute>;
  if (role === 'staff') return <ProtectedRoute roles={['staff','admin']} navigate={navigate}><ReceptionDashboard navigate={navigate}/></ProtectedRoute>;
  if (['patient','doctor','admin'].includes(role)) return <ProtectedRoute roles={[role]} navigate={navigate}><PortalPage navigate={navigate}/></ProtectedRoute>;
  return <main className="system-page"><section className="system-card"><span className="system-symbol">404</span><h1>صفحه پیدا نشد</h1><p>آدرسی که وارد کرده‌اید در Ashkan Med وجود ندارد.</p><button className="btn btn-primary" onClick={()=>navigate('/')}>بازگشت به خانه</button></section></main>;
}
function AppFrame() {
  const { navigate } = useHashRoute();
  return <><GlobalSearch navigate={navigate}/><RouteView/></>;
}
export default function App() {
  return <ErrorBoundary><PreferencesProvider><AuthProvider><AppFrame/></AuthProvider></PreferencesProvider></ErrorBoundary>;
}
