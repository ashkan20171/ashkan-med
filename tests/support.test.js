import test from 'node:test';
import assert from 'node:assert/strict';
const data = new Map();
globalThis.window = { localStorage: {
  getItem: (key) => data.has(key) ? data.get(key) : null,
  setItem: (key, value) => data.set(key, String(value)),
  removeItem: (key) => data.delete(key),
} };
const { storage } = await import('../src/utils/storage.js');
const { supportService } = await import('../src/services/supportService.js');

const asUser = (user) => storage.set('session', user);
test('seeds demo support ticket and returns it to its owner', () => {
  asUser({ id:'demo-patient', name:'کاربر آزمایشی', role:'patient' });
  assert.equal(supportService.list().length, 1);
  assert.equal(supportService.list()[0].id, 'SUP-1001');
});
test('patient can create a ticket and it is linked to their account', () => {
  asUser({ id:'p-22', name:'بیمار تست', role:'patient' });
  const ticket = supportService.create({ subject:'پیگیری آزمایش', category:'بیمه', body:'لطفاً راهنمایی کنید.' });
  assert.equal(ticket.patientId, 'p-22');
  assert.equal(ticket.messages[0].body, 'لطفاً راهنمایی کنید.');
});
test('patients cannot see other patients tickets', () => {
  asUser({ id:'patient-a', name:'الف', role:'patient' });
  const ticket = supportService.create({ subject:'خصوصی', body:'متن محرمانه' });
  asUser({ id:'patient-b', name:'ب', role:'patient' });
  assert.equal(supportService.get(ticket.id), null);
  assert.equal(supportService.list().some((t) => t.id === ticket.id), false);
});
test('staff can reply and update status and priority', () => {
  asUser({ id:'demo-patient', name:'کاربر آزمایشی', role:'patient' });
  const ticket = supportService.create({ subject:'پاسخ لازم', body:'درخواست بررسی' });
  asUser({ id:'demo-staff', name:'کارشناس', role:'staff' });
  const updated = supportService.update(ticket.id, { status:'در حال بررسی', priority:'فوری', assignedTo:'کارشناس شیفت' });
  assert.equal(updated.status, 'در حال بررسی');
  assert.equal(updated.priority, 'فوری');
  assert.equal(supportService.reply(ticket.id,'در حال بررسی است.').messages.length, 2);
});
test('patient reply returns ticket to new queue and closed ticket cannot be replied to', () => {
  asUser({ id:'demo-patient', name:'کاربر آزمایشی', role:'patient' });
  const ticket = supportService.create({ subject:'پرسش', body:'سلام' });
  asUser({ id:'demo-staff', name:'کارشناس', role:'staff' });
  supportService.update(ticket.id,{status:'در انتظار پاسخ بیمار'});
  asUser({ id:'demo-patient', name:'کاربر آزمایشی', role:'patient' });
  assert.equal(supportService.reply(ticket.id,'اطلاعات تکمیلی').status,'جدید');
  asUser({ id:'demo-staff', name:'کارشناس', role:'staff' });
  supportService.update(ticket.id,{status:'بسته‌شده'});
  assert.throws(() => supportService.reply(ticket.id,'پیام جدید'), /بسته شده/);
});
test('only ticket owner can rate a closed ticket', () => {
  asUser({ id:'demo-patient', name:'کاربر آزمایشی', role:'patient' });
  const ticket = supportService.create({ subject:'پشتیبانی', body:'راهنمایی' });
  asUser({ id:'demo-staff', name:'کارشناس', role:'staff' });
  supportService.update(ticket.id,{status:'بسته‌شده'});
  asUser({ id:'demo-patient', name:'کاربر آزمایشی', role:'patient' });
  assert.equal(supportService.rate(ticket.id,4,'خوب بود').rating.score,4);
});
test('validates required ticket fields', () => {
  asUser({ id:'p', name:'بیمار', role:'patient' });
  assert.throws(() => supportService.create({subject:'',body:'متن'}), /موضوع الزامی/);
  assert.throws(() => supportService.create({subject:'موضوع',body:' '}), /شرح درخواست الزامی/);
});
