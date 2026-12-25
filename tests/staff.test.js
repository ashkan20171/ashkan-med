import test from 'node:test';
import assert from 'node:assert/strict';
import { staffService } from '../src/services/staffService.js';

const memory = new Map();
globalThis.window = { localStorage: { getItem: k => memory.has(k) ? memory.get(k) : null, setItem: (k,v) => memory.set(k,v), removeItem: k => memory.delete(k) } };

 test('initial staff directory is seeded', () => {
  const all = staffService.list();
  assert.ok(all.length >= 3);
  assert.ok(all.some(p => p.role === 'پزشک'));
});

test('creates and filters a staff member by branch and role text', () => {
  const item = staffService.save({ name:'کارمند آزمایشی', role:'پرستار', clinicId:'cl-101', email:'nurse@test.example', shifts:['شنبه','جمعه'] });
  assert.equal(staffService.get(item.id).name, 'کارمند آزمایشی');
  assert.equal(staffService.list({ clinicId:'cl-101', query:'پرستار' }).some(p => p.id === item.id), true);
});

test('rejects duplicate email and invalid email', () => {
  assert.throws(() => staffService.save({ name:'تکراری', role:'کارمند', clinicId:'cl-101', email:'nima@example.test' }), /قبلاً ثبت/);
  assert.throws(() => staffService.save({ name:'نامعتبر', role:'کارمند', clinicId:'cl-101', email:'bad-email' }), /ایمیل معتبر/);
});

test('adds leave, rejects duplicate leave date and removes leave', () => {
  const item = staffService.save({ name:'مرخصی آزمایشی', role:'کارمند', clinicId:'cl-101' });
  const updated = staffService.addLeave(item.id, { date:'2027-01-05', reason:'شخصی' });
  assert.equal(updated.leave.length, 1);
  assert.throws(() => staffService.addLeave(item.id, { date:'2027-01-05' }), /مرخصی ثبت شده/);
  assert.equal(staffService.removeLeave(item.id, updated.leave[0].id).leave.length, 0);
});

test('removes staff member', () => {
  const item = staffService.save({ name:'حذف آزمایشی', role:'کارمند', clinicId:'cl-101' });
  staffService.remove(item.id);
  assert.equal(staffService.get(item.id), null);
});
