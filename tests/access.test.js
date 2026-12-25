import test from 'node:test';
import assert from 'node:assert/strict';

const data = new Map();
globalThis.window = { localStorage: {
  getItem: (key) => data.has(key) ? data.get(key) : null,
  setItem: (key, value) => data.set(key, String(value)),
  removeItem: (key) => data.delete(key),
} };
const { accessService } = await import('../src/services/accessService.js');

test('initializes built-in roles and demo users', () => {
  assert.deepEqual(accessService.roles().map((r) => r.id), ['admin','doctor','staff','patient']);
  assert.equal(accessService.users().length, 4);
});
test('admin has view and delete permission on all modules', () => {
  const admin = accessService.users().find((u) => u.id === 'demo-admin');
  assert.equal(accessService.can(admin, 'staff', 'delete'), true);
});
test('doctor is limited to assigned branch', () => {
  const doctor = accessService.users().find((u) => u.id === 'demo-doctor');
  assert.equal(accessService.can(doctor, 'appointments', 'view', 'cl-101'), true);
  assert.equal(accessService.can(doctor, 'appointments', 'view', 'cl-102'), false);
});
test('patient cannot delete appointment', () => {
  const patient = accessService.users().find((u) => u.id === 'demo-patient');
  assert.equal(accessService.can(patient, 'appointments', 'delete'), false);
});
test('custom role can be created and removed when unused', () => {
  const role = accessService.saveRole({ name: 'ناظر گزارش', permissions: { reports: ['view'] }, branches: ['cl-101'] });
  assert.equal(accessService.roles().some((r) => r.id === role.id), true);
  accessService.removeRole(role.id);
  assert.equal(accessService.roles().some((r) => r.id === role.id), false);
});
test('role assigned to a user cannot be deleted', () => {
  const role = accessService.saveRole({ name: 'اپراتور سفارشی', permissions: {}, branches: [] });
  accessService.saveUser({ name: 'آزمایشی', email: 'rbac-test@example.test', roleId: role.id, branches: [] });
  assert.throws(() => accessService.removeRole(role.id), /کاربران این نقش/);
});
test('inactive account is denied', () => {
  const user = accessService.users().find((u) => u.id === 'demo-staff');
  accessService.saveUser({ ...user, active: false });
  assert.equal(accessService.can(user, 'resources', 'view'), false);
});
test('duplicate email is rejected', () => {
  assert.throws(() => accessService.saveUser({ name: 'تکراری', email: 'admin@ashkanmed.local', roleId: 'staff' }), /قبلاً ثبت/);
});
