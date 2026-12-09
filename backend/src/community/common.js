const mongoose = require('mongoose');
const User = require('../models/User');
const { Post } = require('../models/Post');
const authenticate = require('../middleware/authenticate');

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
function wrap(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res)).catch(next);
}
function active(req, res, next) {
  User.findById(req.user.id).select('role isActive').lean().then(user => {
    if (!user || !user.isActive) return next(Object.assign(new Error('Account unavailable'), { status: 403 }));
    req.user.role = user.role;
    next();
  }).catch(next);
}
function id(value) {
  if (typeof value !== 'string' || !/^[a-f0-9]{24}$/i.test(value)) fail(400, 'Invalid identifier');
  return value;
}
function text(value, max, min = 0) {
  if (typeof value !== 'string') fail(400, 'Expected text');
  const cleaned = value.trim();
  if (cleaned.length < min || cleaned.length > max) fail(400, `Text must contain ${min} to ${max} characters`);
  return cleaned;
}
function page(query) {
  const number = Math.max(1, Math.min(1000, Number.parseInt(query.page, 10) || 1));
  return { skip: (number - 1) * 20, limit: 20, page: number };
}
async function post(value) {
  const result = await Post.findById(id(value)).select('title category author').lean();
  if (!result) fail(404, 'Discussion not found');
  return result;
}
function ok(res, data, status = 200) {
  return res.status(status).json({ success: true, data });
}
function schema(fields) {
  return new mongoose.Schema(fields, { timestamps: true, versionKey: false });
}
function ref(model) {
  return { type: mongoose.Schema.Types.ObjectId, ref: model, required: true };
}
module.exports = { fail, wrap, active, authenticate, id, text, page, post, ok, schema, ref };
