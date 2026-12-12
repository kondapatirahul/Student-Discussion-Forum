const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const authenticate = require('../src/middleware/authenticate');
const optionalAuthenticate = require('../src/middleware/optionalAuthenticate');

const secret = 'local-unit-test-secret-not-for-production';
process.env.JWT_SECRET = secret;

function execute(middleware, authorization) {
    const req = { headers: { authorization } };

    const result = {
        status: null,
        body: null,
        nextCalled: false
    };

    const res = {
        status(code) {
            result.status = code;
            return this;
        },
        json(body) {
            result.body = body;
            return this;
        }
    };

    middleware(req, res, () => {
        result.nextCalled = true;
    });

    return { ...result, user: req.user };
}

function token(options = {}) {
    return jwt.sign(
        { sub: 'student-101', role: 'student' },
        secret,
        options
    );
}

test('rejects missing authorization header', () => {
    const result = execute(authenticate, undefined);
    assert.equal(result.status, 401);
    assert.equal(result.nextCalled, false);
});

test('rejects unsupported authorization scheme', () => {
    const result = execute(authenticate, 'Basic credentials');
    assert.equal(result.status, 401);
});

test('rejects malformed JWT', () => {
    const result = execute(authenticate, 'Bearer invalid');
    assert.equal(result.status, 401);
});

test('accepts a correctly signed JWT', () => {
    const result = execute(authenticate, 'Bearer ' + token());
    assert.equal(result.nextCalled, true);
    assert.deepEqual(result.user, {
        id: 'student-101',
        role: 'student'
    });
});

test('rejects expired JWT', () => {
    const result = execute(
        authenticate,
        'Bearer ' + token({ expiresIn: -60 })
    );
    assert.equal(result.status, 401);
});

test('rejects JWT signed with another secret', () => {
    const invalid = jwt.sign(
        { sub: 'student-101', role: 'student' },
        'different-secret'
    );
    const result = execute(authenticate, 'Bearer ' + invalid);
    assert.equal(result.status, 401);
});

test('returns 503 when authentication is not configured', () => {
    delete process.env.JWT_SECRET;
    try {
        const result = execute(authenticate, 'Bearer example');
        assert.equal(result.status, 503);
    } finally {
        process.env.JWT_SECRET = secret;
    }
});

test('optional authentication allows anonymous users', () => {
    const result = execute(optionalAuthenticate, undefined);
    assert.equal(result.nextCalled, true);
    assert.equal(result.user, undefined);
});

test('optional authentication ignores invalid tokens', () => {
    const result = execute(optionalAuthenticate, 'Bearer invalid');
    assert.equal(result.nextCalled, true);
    assert.equal(result.user, undefined);
});

test('optional authentication identifies valid users', () => {
    const result = execute(
        optionalAuthenticate,
        'Bearer ' + token()
    );
    assert.equal(result.nextCalled, true);
    assert.equal(result.user.id, 'student-101');
});

test('optional authentication allows expired sessions as anonymous', () => {
    const result = execute(
        optionalAuthenticate,
        'Bearer ' + token({ expiresIn: -60 })
    );
    assert.equal(result.nextCalled, true);
    assert.equal(result.user, undefined);
});
