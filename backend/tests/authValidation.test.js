const test = require('node:test');
const assert = require('node:assert/strict');
const { validateRegistration } = require('../src/utils/authValidation');

function registration(overrides = {}) {
    return {
        name: 'Student Name',
        email: 'student@example.com',
        password: 'Student123',
        confirmPassword: 'Student123',
        ...overrides
    };
}

test('accepts valid registration details', () => {
    const result = validateRegistration(registration());
    assert.equal(result.valid, true);
    assert.deepEqual(result.errors, []);
});

test('normalizes email and student name', () => {
    const result = validateRegistration(registration({
        name: '  Student Name  ',
        email: '  STUDENT@EXAMPLE.COM  '
    }));
    assert.equal(result.values.name, 'Student Name');
    assert.equal(result.values.email, 'student@example.com');
});

test('rejects missing name', () => {
    const result = validateRegistration(registration({ name: '' }));
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e.includes('Name')));
});

test('rejects excessively long names', () => {
    const result = validateRegistration(registration({
        name: 'a'.repeat(81)
    }));
    assert.equal(result.valid, false);
});

test('rejects invalid email addresses', () => {
    const result = validateRegistration(registration({
        email: 'invalid-email'
    }));
    assert.equal(result.valid, false);
    assert.ok(result.errors.includes('Enter a valid email address.'));
});

test('rejects short passwords', () => {
    const result = validateRegistration(registration({
        password: 'Ab123',
        confirmPassword: 'Ab123'
    }));
    assert.equal(result.valid, false);
});

test('rejects passwords without numbers', () => {
    const result = validateRegistration(registration({
        password: 'StudentPassword',
        confirmPassword: 'StudentPassword'
    }));
    assert.equal(result.valid, false);
});

test('rejects passwords without letters', () => {
    const result = validateRegistration(registration({
        password: '12345678',
        confirmPassword: '12345678'
    }));
    assert.equal(result.valid, false);
});

test('rejects mismatched passwords', () => {
    const result = validateRegistration(registration({
        confirmPassword: 'Different123'
    }));
    assert.equal(result.valid, false);
    assert.ok(result.errors.includes('Passwords do not match.'));
});

test('rejects passwords exceeding bcrypt limit', () => {
    const password = 'A1'.repeat(37);
    const result = validateRegistration(registration({
        password,
        confirmPassword: password
    }));
    assert.equal(result.valid, false);
});

test('handles missing registration fields', () => {
    const result = validateRegistration({});
    assert.equal(result.valid, false);
    assert.ok(result.errors.length > 0);
});
