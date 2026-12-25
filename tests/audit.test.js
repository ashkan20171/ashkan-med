import test from 'node:test';
import assert from 'node:assert/strict';
const data = new Map();
globalThis.window = { localStorage: {
  getItem: (key) => data.has(key) ? data.get(key) : null,
  setItem: (key, value) => data.set(key, String(value)),
  removeItem: (key) => data.delete(key),
} };
const { auditService } = await import('../src/services/auditService.js');
const { authService } = await import('../src/services/authService.js');

test('records actor and event metadata', () => {
  const event = auditService.record({ action: 'create', module: 'test', entityId: 'T-1', description: 'ایجاد آزمایشی' });
  assert.equal(event.actor.id, 'system');
  assert.equal(auditService.list({ module: 'test' })[0].entityId, 'T-1');
});
test('records only approved operational diffs and excludes personal data', () => {
  const event = auditService.record({ action: 'update', module: 'appointments', before: { status: 'pending', date: '2026-01-01', patientName: 'Private', phone: '123' }, after: { status: 'confirmed', date: '2026-01-02', patientName: 'Other', phone: '456' } });
  assert.deepEqual(Object.keys(event.changes).sort(), ['date','status']);
});
test('filters by action, module, and query', () => {
  auditService.record({ action: 'delete', module: 'staff', description: 'حذف پرسنل', entityId: 'EMP-5' });
  assert.equal(auditService.list({ action: 'delete', module: 'staff', query: 'EMP-5' }).length, 1);
});
test('filters by date range', () => {
  auditService.record({ action: 'login', module: 'auth', description: 'ورود' });
  assert.equal(auditService.list({ from: '2000-01-01', to: '2099-12-31' }).length > 0, true);
});
test('exports CSV with escaped values', () => {
  const csv = auditService.exportCsv([{ occurredAt: '2026-01-01', actor: { name: 'A "B"', role: 'admin' }, action: 'login', module: 'auth' }]);
  assert.ok(csv.includes('"A ""B"""'));
});
test('sign-in and sign-out are audited', () => {
  auditService.clear();
  authService.signIn({ email: 'admin@ashkanmed.local', password: 'demo', role: 'admin' });
  assert.equal(auditService.list({ action: 'login', module: 'auth' }).length, 1);
  authService.signOut();
  assert.equal(auditService.list({ action: 'logout', module: 'auth' }).length, 1);
});
