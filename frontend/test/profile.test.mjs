import test from 'node:test';
import assert from 'node:assert/strict';
import { budgetLabel, formFrom, payloadFor, validate } from '../src/profile.js';

const cities = [{ id: 1, cityName: 'Pune' }];
const profile = { cityId: 1, name: 'Rita', userType: 'STUDENT', budgetMin: 0, budgetMax: 12000 };

test('zero survives both conversions and the summary uses Indian grouping', () => {
  const form = formFrom(profile);
  assert.equal(form.budgetMin, '0');
  assert.equal(payloadFor(form).budgetMin, 0);
  assert.equal(budgetLabel(profile), '₹0 – ₹12,000');
  assert.equal(budgetLabel({ budgetMin: 120000 }), 'From ₹1,20,000');
});

test('optional limits are distinct from a zero amount', () => {
  assert.equal(payloadFor(formFrom({})).budgetMin, null);
  assert.equal(budgetLabel({}), 'Not set');
  assert.equal(budgetLabel({ budgetMax: 9000 }), 'Up to ₹9,000');
  assert.equal(budgetLabel({ budgetMin: 5000, budgetMax: 5000 }), '₹5,000');
});

test('budget field errors cover range, format, and Java integer overflow', () => {
  for (const value of ['-1', '2.5', '1e3', '2147483648']) {
    assert.ok(validate({ ...formFrom(profile), budgetMin: value }, cities).budgetMin);
  }
  assert.ok(validate({ ...formFrom(profile), budgetMin: '13000' }, cities).budgetMax);
  assert.deepEqual(validate({ ...formFrom(profile), budgetMax: '0' }, cities), {});
});

test('invalid fields remain independent and obsolete cities are rejected', () => {
  const form = formFrom({ ...profile, phone: 'wrong', name: ' ' });
  assert.deepEqual(Object.keys(validate(form, [])).sort(), ['cityId', 'name', 'phone']);
  assert.deepEqual(validate({ ...formFrom(profile), phone: '+91 91234 56789' }, cities), {});
});

test('profile form never submits server-owned fields', () => {
  const payload = payloadFor(formFrom({ ...profile, role: 'ADMIN', userId: 1, email: 'rita@example.test', completion: {} }));
  for (const key of ['role', 'userId', 'email', 'completion']) assert.equal(key in payload, false);
});
