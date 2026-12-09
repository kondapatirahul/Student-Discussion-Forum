const mongoose = require('mongoose');
const { authenticate, active, wrap, id, text, page, ok, fail, schema, ref } = require('./common');
const { Post, POST_CATEGORIES } = require('../models/Post');

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function validateField(field, value) {
  if (field.type === 'number') {
    if (value === '' || value === null || value === undefined || !['number', 'string'].includes(typeof value)) fail(400, 'Expected a number');
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < field.min || number > field.max) fail(400, `Expected integer between ${field.min} and ${field.max}`);
    return number;
  }
  if (field.type === 'choice') {
    if (!field.options.includes(value)) fail(400, 'Invalid choice');
    return value;
  }
  if (field.type === 'post') return id(value);
  return text(value, field.max || 500, field.required === false ? 0 : 1);
}
function fieldsToSchema(fields) {
  const result = {};
  for (const field of fields) {
    if (field.type === 'number') result[field.key] = { type: Number, min: field.min, max: field.max, required: true };
    else if (field.type === 'choice') result[field.key] = { type: String, enum: field.options, required: true };
    else if (field.type === 'post') result[field.key] = ref('Post');
    else result[field.key] = { type: String, maxlength: field.max || 500, required: field.required !== false };
  }
  return result;
}
async function validate(fields, data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail(400, 'Expected an object');
  const result = {};
  for (const field of fields) {
    const value = validateField(field, data[field.key]);
    if (field.type === 'post' && !await Post.exists({ _id: value })) fail(404, 'Discussion not found');
    result[field.key] = value;
  }
  return result;
}
function createModel(name, spec) {
  const item = new mongoose.Schema({ ...fieldsToSchema(spec.items), done: { type: Boolean, default: false } }, { timestamps: true });
  const record = schema({
    owner: ref('User'),
    ...fieldsToSchema(spec.fields),
    archived: { type: Boolean, default: false },
    revision: { type: Number, default: 0, min: 0 },
    items: { type: [item], default: [] }
  });
  record.index({ owner: 1, archived: 1, updatedAt: -1, _id: -1 });
  return mongoose.model(name, record);
}
function createRouter(Model, spec, hooks = {}) {
  const router = require('express').Router();
  router.use(authenticate, active);
  function scope(req) { return { owner: req.user.id, _id: id(req.params.id) }; }
  async function read(req) {
    const record = await Model.findOne(scope(req));
    if (!record) fail(404, 'Workspace not found');
    return record;
  }
  function checkRevision(req, record) {
    if (!Number.isSafeInteger(req.body?.revision) || req.body.revision !== record.revision) fail(409, 'Workspace changed. Reload before editing.');
  }
  async function mutate(req, res, operation) {
    const record = await read(req);
    checkRevision(req, record);
    const changes = await operation(record);
    const updated = await Model.findOneAndUpdate({ ...scope(req), revision: record.revision }, {
      ...changes, $inc: { revision: 1 }
    }, { new: true, runValidators: true });
    if (!updated) fail(409, 'Workspace changed. Reload before editing.');
    return ok(res, updated);
  }
  function requireOpen(record) { if (record.archived) fail(409, 'Restore this workspace before editing'); }
  function findItem(record, value) {
    const item = record.items.id(id(value));
    if (!item) fail(404, 'Item not found');
    return item;
  }
  router.get('/', wrap(async (req, res) => {
    const filter = { owner: req.user.id, archived: req.query.archived === 'true' };
    if (req.query.search) {
      const term = escapeRegex(text(req.query.search, 100, 1));
      filter.$or = spec.fields.filter(field => field.type !== 'number' && field.type !== 'post').map(field => ({ [field.key]: { $regex: term, $options: 'i' } }));
    }
    const { skip, limit } = page(req.query);
    const rows = await Model.find(filter).sort({ updatedAt: -1, _id: -1 }).skip(skip).limit(limit).lean();
    ok(res, rows.map(row => {
      const { items, ...rest } = row;
      return { ...rest, itemCount: items.length, doneCount: items.filter(item => item.done).length };
    }));
  }));
  router.post('/', wrap(async (req, res) => {
    const values = await validate(spec.fields, req.body);
    ok(res, await Model.create({ ...values, owner: req.user.id }), 201);
  }));
  router.get('/:id', wrap(async (req, res) => ok(res, await read(req))));
  router.put('/:id', wrap(async (req, res) => mutate(req, res, async record => {
    requireOpen(record);
    return { $set: await validate(spec.fields, req.body) };
  })));
  router.patch('/:id/archive', wrap(async (req, res) => mutate(req, res, async () => {
    if (typeof req.body.archived !== 'boolean') fail(400, 'Expected archive flag');
    return { $set: { archived: req.body.archived } };
  })));
  router.post('/:id/items', wrap(async (req, res) => mutate(req, res, async record => {
    requireOpen(record);
    if (record.items.length >= 60) fail(409, 'Workspace holds at most 60 items');
    const values = await validate(spec.items, req.body);
    if (hooks.beforeItem) await hooks.beforeItem(record, values);
    return { $push: { items: values } };
  })));
  router.put('/:id/items/:itemId', wrap(async (req, res) => mutate(req, res, async record => {
    requireOpen(record);
    const item = findItem(record, req.params.itemId);
    const values = await validate(spec.items, req.body);
    if (hooks.beforeItem) await hooks.beforeItem(record, values, item);
    item.set(values);
    return { $set: { items: record.items.toObject() } };
  })));
  router.patch('/:id/items/:itemId', wrap(async (req, res) => mutate(req, res, async record => {
    requireOpen(record);
    const item = findItem(record, req.params.itemId);
    if (typeof req.body.done !== 'boolean') fail(400, 'Expected completion flag');
    item.done = req.body.done;
    return { $set: { items: record.items.toObject() } };
  })));
  router.delete('/:id/items/:itemId', wrap(async (req, res) => mutate(req, res, async record => {
    requireOpen(record);
    const item = findItem(record, req.params.itemId);
    return { $pull: { items: { _id: item._id } } };
  })));
  router.get('/:id/insights', wrap(async (req, res) => {
    const record = await read(req);
    ok(res, await hooks.insights(record));
  }));
  router.delete('/:id', wrap(async (req, res) => {
    const record = await read(req);
    checkRevision(req, record);
    if (!record.archived) fail(409, 'Archive before deleting permanently');
    const result = await Model.deleteOne({ ...scope(req), revision: record.revision });
    if (!result.deletedCount) fail(409, 'Workspace changed');
    ok(res, { removed: true });
  }));
  return router;
}
module.exports = { createModel, createRouter, escapeRegex, POST_CATEGORIES };
