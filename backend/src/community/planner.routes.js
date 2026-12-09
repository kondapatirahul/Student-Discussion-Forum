const router = require('express').Router();
const Model = require('./planner.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);
function validate(req) {
  const dueAt = new Date(req.body.dueAt);
  if (!Number.isFinite(dueAt.getTime())) fail(400, 'Invalid due date');
  const priority = text(req.body.priority, 10, 1).toLowerCase();
  if (!['low', 'normal', 'high'].includes(priority)) fail(400, 'Invalid priority');
  return { title: text(req.body.title, 120, 3), notes: text(req.body.notes || '', 1500), dueAt, priority };
}
function present(row, user) {
  const owned = String(row.owner) === user;
  return { ...row, owned, overdue: !row.completedAt && new Date(row.dueAt) < new Date() };
}
async function ownedUpdate(key, user, changes) {
  const updated = await Model.findOneAndUpdate({ _id: key, owner: user }, { $set: changes }, { new: true, runValidators: true });
  if (!updated) fail(404, 'Record not found');
  return updated;
}
router.get('/', wrap(async (req, res) => {
  const user = String(req.user.id);
  const filter = { owner: user };
  const { skip, limit } = page(req.query);
  const rows = await Model.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean();
  ok(res, rows.map(row => present(row, user)));
}));
router.post('/', wrap(async (req, res) => {
  const user = String(req.user.id);
  const row = await Model.create({ ...validate(req), owner: user });
  ok(res, present(row.toObject(), user), 201);
}));
async function change(req, key, user) {
  if (req.body.action === 'complete') return ownedUpdate(key, user, { completedAt: new Date() });
  if (req.body.action === 'reopen') return ownedUpdate(key, user, { completedAt: null });
  if (req.body.action === 'reschedule') {
    const dueAt = new Date(req.body.dueAt);
    if (!Number.isFinite(dueAt.getTime())) fail(400, 'Invalid due date');
    return ownedUpdate(key, user, { dueAt });
  }
  fail(400, 'Unknown action');
}
router.patch('/:id', wrap(async (req, res) => {
  const user = String(req.user.id);
  const row = await change(req, id(req.params.id), user);
  if (!row) fail(404, 'Record not found');
  ok(res, present(row.toObject(), user));
}));
router.delete('/:id', wrap(async (req, res) => {
  const row = await Model.findOneAndDelete({ _id: id(req.params.id), owner: req.user.id });
  if (!row) fail(404, 'Record not found');
  ok(res, { removed: true });
}));
module.exports = router;
