const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Bookmark = require('../src/community/bookmarks.model');

test('bookmark requires owner and post references', () => {
  const bookmark = new Bookmark({});
  const error = bookmark.validateSync();

  assert.ok(error);
  assert.ok(error.errors.owner);
  assert.ok(error.errors.post);
});

test('bookmark accepts valid owner and post references', () => {
  const bookmark = new Bookmark({
    owner: new mongoose.Types.ObjectId(),
    post: new mongoose.Types.ObjectId()
  });

  assert.equal(bookmark.validateSync(), undefined);
});

test('bookmark trims and stores its note', () => {
  const bookmark = new Bookmark({
    owner: new mongoose.Types.ObjectId(),
    post: new mongoose.Types.ObjectId(),
    note: 'Useful discussion'
  });

  assert.equal(bookmark.note, 'Useful discussion');
  assert.equal(bookmark.validateSync(), undefined);
});

test('bookmark rejects notes longer than 500 characters', () => {
  const bookmark = new Bookmark({
    owner: new mongoose.Types.ObjectId(),
    post: new mongoose.Types.ObjectId(),
    note: 'a'.repeat(501)
  });

  const error = bookmark.validateSync();

  assert.ok(error);
  assert.ok(error.errors.note);
});

test('bookmark defines owner and post uniqueness index', () => {
  const indexes = Bookmark.schema.indexes();

  assert.ok(indexes.some(([fields, options]) =>
    fields.owner === 1 && fields.post === 1 && options.unique === true
  ));
});

test('bookmark defines owner and updatedAt index', () => {
  const indexes = Bookmark.schema.indexes();

  assert.ok(indexes.some(([fields]) =>
    fields.owner === 1 && fields.updatedAt === -1
  ));
});
