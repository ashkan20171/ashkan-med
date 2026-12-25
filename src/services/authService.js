import { storage } from '../utils/storage.js';
import { auditService } from './auditService.js';

const SESSION_KEY = 'session';
const DEMO_USERS = {
  patient: { id: 'demo-patient', name: 'کاربر آزمایشی', email: 'patient@ashkanmed.local', role: 'patient' },
  doctor: { id: 'demo-doctor', name: 'دکتر نمونه', email: 'doctor@ashkanmed.local', role: 'doctor' },
  staff: { id: 'demo-staff', name: 'منشی نمونه', email: 'staff@ashkanmed.local', role: 'staff' },
  admin: { id: 'demo-admin', name: 'مدیر سامانه', email: 'admin@ashkanmed.local', role: 'admin' },
};

export const authService = {
  getSession: () => storage.get(SESSION_KEY, null),
  signIn({ email, password, role = 'patient' }) {
    if (!email?.trim() || !password?.trim()) throw new Error('ایمیل و گذرواژه الزامی هستند.');
    const user = { ...(DEMO_USERS[role] || DEMO_USERS.patient), email: email.trim() };
    storage.set(SESSION_KEY, user);
    auditService.record({ action: 'login', module: 'auth', entityType: 'user', entityId: user.id, description: 'ورود کاربر به سامانه' });
    return user;
  },
  signOut() { const user = storage.get(SESSION_KEY, null); if (user) auditService.record({ action: 'logout', module: 'auth', entityType: 'user', entityId: user.id, description: 'خروج کاربر از سامانه' }); storage.remove(SESSION_KEY); },
  getDemoUsers: () => DEMO_USERS,
};
