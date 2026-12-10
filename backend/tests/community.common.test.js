const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const {
  fail,
  wrap,
  id,
  text,
  page,
  schema,
  ref
} = require('../src/community/common');

test('fail creates an error with status and message', () => {
  assert.throws(
    () => fail(400, 'Invalid request'),
    (error) => error.status === 400 && error.message === 'Invalid request'
  );
});

test('id accepts valid MongoDB ObjectIds', () => {
  const value = '507f1f77bcf86cd799439011';
  assert.equal(id(value), value);
});

test('id rejects invalid identifiers', () => {
  assert.throws(() => id('invalid'), { status: 400 });
  assert.throws(() => id('12345'), { status: 400 });
  assert.throws(() => id(null), { status: 400 });
});

test('text trims whitespace and returns cleaned text', () => {
  assert.equal(text('  hello world  ', 20), 'hello world');
});

test('text rejects invalid types and out-of-range lengths', () => {
  assert.throws(() => text(123, 20), { status: 400 });
  assert.throws(() => text('hello', 3), { status: 400 });
  assert.throws(() => text(' ', 10, 1), { status: 400 });
});

test('page returns default pagination values', () => {
  assert.deepEqual(page({}), {
    skip: 0,
    limit: 20,
    page: 1
  });
});

test('page calculates skip and restricts page boundaries', () => {
  assert.deepEqual(page({ page: '3' }), {
    skip: 40,
    limit: 20,
    page: 3
  });

  assert.equal(page({ page: '-5' }).page, 1);
  assert.equal(page({ page: '5000' }).page, 1000);
});

test('wrap forwards asynchronous errors to next', async () => {
  const expectedError = new Error('Async failure');
  let receivedError;

  const handler = wrap(async () => {
    throw expectedError;
  });

  await handler({}, {}, (error) => {
    receivedError = error;
  });

  assert.equal(receivedError, expectedError);
});

test('wrap executes successful asynchronous handlers', async () => {
  let executed = false;

  const handler = wrap(async () => {
    executed = true;
  });

  await handler({}, {}, () => {
    assert.fail('next should not be called');
  });

  assert.equal(executed, true);
});

test('schema creates timestamped schemas without version keys', () => {
  const result = schema({
    name: String
  });

  assert.ok(result instanceof mongoose.Schema);
  assert.equal(result.options.timestamps, true);
  assert.equal(result.options.versionKey, false);
});

test('ref creates required ObjectId references', () => {
  const result = ref('User');

  assert.equal(result.type, mongoose.Schema.Types.ObjectId);
  assert.equal(result.ref, 'User');
  assert.equal(result.required, true);
});