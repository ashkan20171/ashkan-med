import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRoutePath } from '../src/utils/routeUtils.js';

test('empty and root hashes resolve to home', () => {
  assert.equal(normalizeRoutePath(''), '/');
  assert.equal(normalizeRoutePath('#'), '/');
  assert.equal(normalizeRoutePath('#/'), '/');
});

test('adds a leading slash and removes trailing slashes', () => {
  assert.equal(normalizeRoutePath('#doctors/'), '/doctors');
  assert.equal(normalizeRoutePath('/patient///'), '/patient');
});

test('removes query parameters from route matching', () => {
  assert.equal(normalizeRoutePath('#/doctors?specialty=cardiology'), '/doctors');
  assert.equal(normalizeRoutePath('/records?tab=lab&sort=recent'), '/records');
});

test('collapses repeated separators without changing route segments', () => {
  assert.equal(normalizeRoutePath('#//clinics///north/'), '/clinics/north');
});
