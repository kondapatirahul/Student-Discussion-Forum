const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../src/app');

async function request(path) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const address = server.address();
    return await fetch(`http://127.0.0.1:${address.port}${path}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

test('GET /api/dashboard/overview returns dashboard summary', async () => {
  const response = await request('/api/dashboard/overview');
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.totalDiscussions, 0);
  assert.equal(body.data.activeStudents, 0);
  assert.equal(body.data.totalComments, 0);
  assert.deepEqual(
    body.data.categories.map((category) => category.name),
    ['Programming', 'Academics', 'Projects', 'Campus Life']
  );
  assert.deepEqual(body.data.recentDiscussions, []);
  assert.equal(typeof body.data.message, 'string');
});
