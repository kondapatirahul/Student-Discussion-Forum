const router = require('express').Router();
const Model = require('./skill-roadmap.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
const transitions = {"planned": ["learning"], "learning": ["paused", "mastered"], "paused": ["learning"], "mastered": ["learning"]};
router.use(authenticate, active);

function number(value, max) {
  if (value === '' || value === null || !['string', 'number'].includes(typeof value)) fail(400, 'Expected a number');
  const result = Number(value);
  if (!Number.isInteger(result) || result < 0 || result > max) fail(400, `Number must be between 0 and ${max}`);
  return result;
}
function date(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail(400, 'Expected a calendar date');
  const result = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(result.getTime()) || result.toISOString().slice(0, 10) !== value) fail(400, 'Invalid calendar date');
  return result;
}
function validate(body) {
  return {
    skill: text(body.skill, 120, 1),
    objective: text(body.objective, 2000, 1),
    practice: text(body.practice, 3000, 1),
    targetDate: date(body.targetDate),
    progress: number(body.progress, 100),
  };
}
function scope(req) {
  return { owner: req.user.id, _id: id(req.params.id) };
}
function revision(value) {
  if (!Number.isSafeInteger(value) || value < 0) fail(400, 'Invalid revision');
  return value;
}
async function current(req) {
  const row = await Model.findOne(scope(req)).lean();
  if (!row) fail(404, 'Entry not found');
  if (row.revision !== revision(req.body.revision)) fail(409, 'Entry changed. Reload and retry.');
  return row;
}
async function save(req, res, row, operation) {
  const updated = await Model.findOneAndUpdate({ ...scope(req), revision: row.revision }, {
    ...operation,
    $inc: { revision: 1 }
  }, { new: true, runValidators: true });
  if (!updated) fail(409, 'Entry changed. Reload and retry.');
  return ok(res, updated);
}
router.get('/summary', wrap(async (req, res) => {
  const counts = await Model.aggregate([
    { $match: { owner: new Model.base.Types.ObjectId(req.user.id) } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  const statuses = Object.fromEntries(Object.keys(transitions).map(status => [status, 0]));
  for (const item of counts) statuses[item._id] = item.count;
  ok(res, { statuses, total: counts.reduce((sum, item) => sum + item.count, 0) });
}));
router.get('/', wrap(async (req, res) => {
  const filter = { owner: req.user.id };
  if (req.query.status) {
    if (!Object.hasOwn(transitions, req.query.status)) fail(400, 'Invalid status');
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const term = text(req.query.search, 100, 1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = ["skill", "objective", "practice"].map(field => ({ [field]: { $regex: term, $options: 'i' } }));
  }
  const { skip, limit } = page(req.query);
  const rows = await Model.find(filter).sort({ updatedAt: -1, _id: -1 }).skip(skip).limit(limit).lean();
  ok(res, rows);
}));
router.post('/', wrap(async (req, res) => {
  const row = await Model.create({ ...validate(req.body), owner: req.user.id });
  ok(res, row, 201);
}));
router.put('/:id', wrap(async (req, res) => {
  const row = await current(req);
  return save(req, res, row, { $set: validate(req.body) });
}));
router.patch('/:id', wrap(async (req, res) => {
  const row = await current(req);
  const next = req.body.status;
  if (!transitions[row.status]?.includes(next)) fail(400, 'Invalid status transition');
  return save(req, res, row, {
    $set: { status: next },
    $push: { history: { $each: [{ from: row.status, to: next, at: new Date() }], $slice: -50 } }
  });
}));
router.delete('/:id', wrap(async (req, res) => {
  const row = await current(req);
  const result = await Model.deleteOne({ ...scope(req), revision: row.revision });
  if (!result.deletedCount) fail(409, 'Entry changed. Reload and retry.');
  ok(res, { removed: true });
}));
module.exports = router;
