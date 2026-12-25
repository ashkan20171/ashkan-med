import { auditService } from './auditService.js';
import { storage } from '../utils/storage.js';

const ROLE_KEY = 'access-roles';
const USER_KEY = 'access-users';
export const ACCESS_MODULES = [
  { id: 'dashboard', label: 'داشبورد' },
  { id: 'appointments', label: 'نوبت‌دهی' },
  { id: 'patients', label: 'بیماران و پرونده‌ها' },
  { id: 'doctors', label: 'پزشکان' },
  { id: 'clinics', label: 'کلینیک‌ها و شعب' },
  { id: 'resources', label: 'اتاق‌ها و تجهیزات' },
  { id: 'staff', label: 'پرسنل' },
  { id: 'finance', label: 'مالی و پرداخت‌ها' },
  { id: 'reports', label: 'گزارش‌ها' },
  { id: 'settings', label: 'تنظیمات' },
];
export const ACTIONS = [
  { id: 'view', label: 'مشاهده' },
  { id: 'create', label: 'ایجاد' },
  { id: 'edit', label: 'ویرایش' },
  { id: 'delete', label: 'حذف' },
];
const all = Object.fromEntries(ACCESS_MODULES.map((m) => [m.id, ACTIONS.map((a) => a.id)]));
const viewOnly = Object.fromEntries(ACCESS_MODULES.map((m) => [m.id, ['view']]));
const defaults = [
  { id: 'admin', name: 'مدیر سامانه', builtIn: true, permissions: all, branches: ['all'] },
  { id: 'doctor', name: 'پزشک', builtIn: true, permissions: { ...viewOnly, patients: ['view','edit'], appointments: ['view','edit'], doctors: ['view'], finance: ['view'], reports: ['view'] }, branches: ['assigned'] },
  { id: 'staff', name: 'پذیرش', builtIn: true, permissions: { ...viewOnly, appointments: ['view','create','edit'], patients: ['view','create','edit'], resources: ['view','edit'], finance: ['view','create'] }, branches: ['assigned'] },
  { id: 'patient', name: 'بیمار', builtIn: true, permissions: { ...viewOnly, appointments: ['view','create','edit'], patients: ['view'], finance: ['view','create'], settings: ['view','edit'] }, branches: [] },
];
const clone = (value) => JSON.parse(JSON.stringify(value));
const roleList = () => {
  const saved = storage.get(ROLE_KEY, null);
  if (Array.isArray(saved)) return saved;
  storage.set(ROLE_KEY, defaults);
  return clone(defaults);
};
const userList = () => {
  const saved = storage.get(USER_KEY, null);
  if (Array.isArray(saved)) return saved;
  const users = [
    { id: 'demo-admin', name: 'مدیر سامانه', email: 'admin@ashkanmed.local', roleId: 'admin', active: true, branches: ['all'] },
    { id: 'demo-doctor', name: 'دکتر نمونه', email: 'doctor@ashkanmed.local', roleId: 'doctor', active: true, branches: ['cl-101'] },
    { id: 'demo-staff', name: 'منشی نمونه', email: 'staff@ashkanmed.local', roleId: 'staff', active: true, branches: ['cl-102'] },
    { id: 'demo-patient', name: 'کاربر آزمایشی', email: 'patient@ashkanmed.local', roleId: 'patient', active: true, branches: [] },
  ];
  storage.set(USER_KEY, users);
  return clone(users);
};
export const accessService = {
  modules: () => clone(ACCESS_MODULES),
  actions: () => clone(ACTIONS),
  roles: () => clone(roleList()),
  users: () => clone(userList()),
  saveRole(input) {
    const name = String(input.name || '').trim();
    if (!name) throw new Error('نام نقش الزامی است.');
    const roles = roleList();
    const id = input.id || `role-${Date.now()}`;
    const role = { id, name, builtIn: Boolean(input.builtIn), permissions: input.permissions || {}, branches: input.branches || [] };
    storage.set(ROLE_KEY, roles.some((r) => r.id === id) ? roles.map((r) => r.id === id ? role : r) : [...roles, role]);
    auditService.record({ action: input.id ? 'update' : 'create', module: 'access', entityType: 'role', entityId: id, description: `ذخیره نقش: ${name}` });
    return clone(role);
  },
  removeRole(id) {
    if (['admin','doctor','staff','patient'].includes(id)) throw new Error('نقش‌های پیش‌فرض قابل حذف نیستند.');
    if (userList().some((u) => u.roleId === id)) throw new Error('ابتدا کاربران این نقش را به نقش دیگری منتقل کنید.');
    storage.set(ROLE_KEY, roleList().filter((r) => r.id !== id));
    auditService.record({ action: 'delete', module: 'access', entityType: 'role', entityId: id, description: 'حذف نقش سفارشی' });
  },
  saveUser(input) {
    const users = userList();
    const email = String(input.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('ایمیل معتبر الزامی است.');
    if (!roleList().some((r) => r.id === input.roleId)) throw new Error('نقش انتخاب‌شده معتبر نیست.');
    if (users.some((u) => u.email === email && u.id !== input.id)) throw new Error('این ایمیل قبلاً ثبت شده است.');
    const user = { id: input.id || `user-${Date.now()}`, name: String(input.name || '').trim() || email, email, roleId: input.roleId, active: input.active !== false, branches: Array.isArray(input.branches) ? input.branches : [] };
    storage.set(USER_KEY, users.some((u) => u.id === user.id) ? users.map((u) => u.id === user.id ? user : u) : [user, ...users]);
    auditService.record({ action: input.id ? 'update' : 'create', module: 'access', entityType: 'user', entityId: user.id, description: `به‌روزرسانی حساب کاربری و نقش ${user.roleId}` });
    return clone(user);
  },
  resolveUser(user) {
    if (!user) return null;
    const record = userList().find((u) => u.id === user.id || u.email === user.email);
    if (!record) return { ...user, active: true, roleId: user.role || 'patient', branches: [] };
    const role = roleList().find((r) => r.id === record.roleId);
    return { ...user, ...record, role: record.roleId, roleName: role?.name || record.roleId, permissions: role?.permissions || {}, effectiveBranches: record.branches.includes('all') ? ['all'] : record.branches };
  },
  can(user, moduleId, action = 'view', branchId = null) {
    const resolved = this.resolveUser(user);
    if (!resolved?.active) return false;
    const allowed = resolved.permissions?.[moduleId] || [];
    if (!allowed.includes(action)) return false;
    const branches = resolved.effectiveBranches || [];
    if (branchId && !branches.includes('all') && !branches.includes(branchId)) return false;
    return true;
  },
  hasModule(user, moduleId) { return this.can(user, moduleId, 'view'); },
};
