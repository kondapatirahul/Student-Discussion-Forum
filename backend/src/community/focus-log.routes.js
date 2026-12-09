const router = require('express').Router();
const Model = require('./focus-log.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);

function validate(body) {
  const subject = text(body.subject, 100, 1);
  const minutes = body.minutes;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 480) fail(400, 'Minutes must be a whole number from 1 to 480');
  const reflection = text(body.reflection, 2000, 1);
  return { subject, minutes, reflection };
}
function scope(req) {
  return { owner: req.user.id, _id: id(req.params.id) };
}
async function update(res, filter, changes) {
  const row = await Model.findOneAndUpdate(filter, { $set: changes }, { new: true, runValidators: true });
  if (!row) fail(404, 'Record not found or changed');
  return ok(res, row);
}
router.get('/', wrap(async (req, res) => {
  const filter = { owner: req.user.id };
  if (req.query.productive === 'true') filter.productive = true;
  if (req.query.search) {
    const search = text(req.query.search, 100, 1);
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = ["subject", "reflection"].map(field => ({ [field]: { $regex: escaped, $options: 'i' } }));
  }
  const { skip, limit } = page(req.query);
  const rows = await Model.find(filter).sort({ sessionDate: -1, _id: -1 }).skip(skip).limit(limit).lean();
  ok(res, rows);
}));

router.get('/summary', wrap(async (req, res) => {
  const mongoose = require('mongoose');
  const owner = new mongoose.Types.ObjectId(req.user.id);
  const start = new Date(Date.now() - 7 * 86400000);
  const rows = await Model.aggregate([
    { $match: { owner, sessionDate: { $gte: start } } },
    { $group: { _id: null, minutes: { $sum: '$minutes' }, sessions: { $sum: 1 }, productiveMinutes: { $sum: { $cond: ['$productive', '$minutes', 0] } } } }
  ]);
  ok(res, rows[0] || { minutes: 0, sessions: 0, productiveMinutes: 0 });
}));

router.post('/', wrap(async (req, res) => {
  const row = await Model.create({ ...validate(req.body), owner: req.user.id });
  ok(res, row, 201);
}));
router.put('/:id', wrap(async (req, res) => {
  const filter = scope(req);
  const values = validate(req.body);
  return update(res, filter, values);
}));
router.patch('/:id', wrap(async (req, res) => {
  const filter = scope(req);
  const action = req.body.action;
  if (action === 'productive') {
    if (typeof req.body.value !== 'boolean') fail(400, 'Expected a boolean');
    return update(res, filter, { productive: req.body.value });
  }
  fail(400, 'Unknown action');
}));
router.delete('/:id', wrap(async (req, res) => {
  const row = await Model.findOneAndDelete(scope(req));
  if (!row) fail(404, 'Record not found');
  ok(res, { removed: true });
}));
module.exports = router;
