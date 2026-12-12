const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

const secret = 'comment-route-test-secret';
process.env.JWT_SECRET = secret;

const token = jwt.sign(
  { role: 'student' },
  secret,
  { subject: '507f1f77bcf86cd799439011' }
);

async function request(path, method = 'GET', body, authenticated = false) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const address = server.address();
    const headers = {};

    if (body) headers['Content-Type'] = 'application/json';
    if (authenticated) headers.Authorization = `Bearer ${token}`;

    return await fetch(`http://127.0.0.1:${address.port}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

test('GET comments rejects an invalid discussion ID', async () => {
  const response = await request('/api/posts/not-a-valid-id/comments');
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, 'The discussion ID is invalid.');
});

test('POST comments rejects unauthenticated creation requests', async () => {
  const response = await request('/api/posts/507f1f77bcf86cd799439011/comments', 'POST', {
    content: 'This is a valid comment.'
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Authentication is required.');
});

test('POST comments rejects an invalid discussion ID', async () => {
  const response = await request('/api/posts/not-a-valid-id/comments', 'POST', {
    content: 'This is a valid comment.'
  }, true);
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, 'The discussion ID is invalid.');
});

test('PATCH comments rejects invalid discussion or comment IDs', async () => {
  const response = await request(
    '/api/posts/not-a-valid-id/comments/not-a-valid-id',
    'PATCH',
    { content: 'Updated comment content.' },
    true
  );
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, 'The discussion or comment ID is invalid.');
});

test('DELETE comments rejects invalid discussion or comment IDs', async () => {
  const response = await request(
    '/api/posts/not-a-valid-id/comments/not-a-valid-id',
    'DELETE',
    undefined,
    true
  );
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, 'The discussion or comment ID is invalid.');
});

test('POST comment reactions rejects unauthenticated requests', async () => {
  const response = await request(
    '/api/posts/507f1f77bcf86cd799439011/comments/507f1f77bcf86cd799439012/reaction',
    'POST'
  );
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Authentication is required.');
});
