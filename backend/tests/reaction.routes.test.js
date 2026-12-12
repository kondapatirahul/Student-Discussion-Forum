const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

const secret = 'reaction-route-test-secret';
process.env.JWT_SECRET = secret;

const token = jwt.sign(
  { role: 'student' },
  secret,
  { subject: '507f1f77bcf86cd799439011' }
);

async function request(path, authenticated = false) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const address = server.address();
    const headers = {};

    if (authenticated) {
      headers.Authorization = `Bearer ${token}`;
    }

    return await fetch(`http://127.0.0.1:${address.port}${path}`, {
      method: 'POST',
      headers
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

test('POST post reactions rejects unauthenticated requests', async () => {
  const response = await request(
    '/api/posts/507f1f77bcf86cd799439012/reaction'
  );
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Authentication is required.');
});

test('POST post reactions rejects invalid post IDs', async () => {
  const response = await request('/api/posts/not-a-valid-id/reaction', true);
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(
    body.message,
    'The discussion or reaction target ID is invalid.'
  );
});

test('POST comment reactions rejects unauthenticated requests', async () => {
  const response = await request(
    '/api/posts/507f1f77bcf86cd799439012/comments/507f1f77bcf86cd799439013/reaction'
  );
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Authentication is required.');
});

test('POST comment reactions rejects invalid discussion IDs', async () => {
  const response = await request(
    '/api/posts/not-a-valid-id/comments/507f1f77bcf86cd799439013/reaction',
    true
  );
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(
    body.message,
    'The discussion or reaction target ID is invalid.'
  );
});

test('POST comment reactions rejects invalid comment IDs', async () => {
  const response = await request(
    '/api/posts/507f1f77bcf86cd799439012/comments/not-a-valid-id/reaction',
    true
  );
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(
    body.message,
    'The discussion or reaction target ID is invalid.'
  );
});
