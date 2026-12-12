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

test('POST /api/posts rejects unauthenticated creation requests', async () => {
  const response = await request('/api/posts', 'POST', {
    title: 'Valid discussion title',
    content: 'This is a sufficiently long discussion description.',
    category: 'Programming'
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Authentication is required.');
});

test('GET /api/posts rejects an invalid category filter', async () => {
  const response = await request('/api/posts?category=InvalidCategory');
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Choose a valid discussion category.');
});

test('GET /api/posts/:id rejects an invalid discussion ID', async () => {
  const response = await request('/api/posts/not-a-valid-id');
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, 'The discussion ID is invalid.');
});

test('PATCH /api/posts/:id rejects unauthenticated update requests', async () => {
  const response = await request('/api/posts/not-a-valid-id', 'PATCH', {
    title: 'Updated discussion title',
    content: 'This is a sufficiently long discussion description.',
    category: 'Programming'
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Authentication is required.');
});
