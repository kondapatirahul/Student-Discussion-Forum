const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../src/app');

async function request(path, method = 'GET', body) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const address = server.address();
    return await fetch(`http://127.0.0.1:${address.port}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

test('POST /api/auth/register rejects invalid registration details', async () => {
  const response = await request('/api/auth/register', 'POST', {
    name: 'A',
    email: 'invalid-email',
    password: '123',
    confirmPassword: '456'
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Please correct the registration details.');
  assert.ok(Array.isArray(body.errors));
  assert.ok(body.errors.length > 0);
});

test('POST /api/auth/login rejects missing credentials', async () => {
  const response = await request('/api/auth/login', 'POST', {
    email: '',
    password: ''
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Email and password are required.');
});

test('GET /api/auth/me rejects unauthenticated requests', async () => {
  const response = await request('/api/auth/me');
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Authentication is required.');
});

test('POST /api/auth/logout rejects unauthenticated requests', async () => {
  const response = await request('/api/auth/logout', 'POST');
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Authentication is required.');
});
