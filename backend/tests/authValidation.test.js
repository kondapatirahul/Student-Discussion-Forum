const test = require('node:test');
const assert = require('node:assert/strict');
const { validateRegistration } = require('../src/utils/authValidation');

const validPayload = {
  name: 'Mahima',
  email: 'mahima@example.com',
  password: 'Mahima123',
  confirmPassword: 'Mahima123'
};

test('accepts a valid registration email', () => {
  const result = validateRegistration(validPayload);
  assert.equal(result.valid, true);
});

test('normalizes email to lowercase', () => {
  const result = validateRegistration({
    ...validPayload,
    email: 'MAHIMA@EXAMPLE.COM'
  });
  assert.equal(result.values.email, 'mahima@example.com');
});

test('rejects email containing whitespace', () => {
  const result = validateRegistration({
    ...validPayload,
    email: 'mahima @example.com'
  });
  assert.equal(result.valid, false);
});

test('rejects email without a domain extension', () => {
  const result = validateRegistration({
    ...validPayload,
    email: 'mahima@example'
  });
  assert.equal(result.valid, false);
});

test('rejects non-string email values', () => {
  const result = validateRegistration({
    ...validPayload,
    email: 12345
  });
  assert.equal(result.valid, false);
});
