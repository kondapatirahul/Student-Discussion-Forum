const router = require('express').Router();
const Model = require('./events.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);
function validate(req) {
  const startsAt = new Date(req.body.startsAt);
  const capacity = Number(req.body.capacity);
  if (!Number.isFinite(startsAt.getTime()) || startsAt <= new Date()) fail(400, 'Choose a future date');
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 200) fail(400, 'Capacity must be 1–200');
  return { title: text(req.body.title, 120, 3), details: text(req.body.details, 1500, 3), startsAt, capacity };
}
function present(row, user) {
  const owned = String(row.owner) === user;
  const { attendees, ...safe } = row;
  return { ...safe, owned, attending: attendees.some(x => String(x) === user), count: attendees.length };
}
async function ownedUpdate(key, user, changes) {
  const updated = await Model.findOneAndUpdate({ _id: key, owner: user }, { $set: changes }, { new: true, runValidators: true });
  if (!updated) fail(404, 'Record not found');
  return updated;
}
router.get('/', wrap(async (req, res) => {
  const user = String(req.user.id);
  const filter = req.query.mine === 'true' ? { owner: user } : {};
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
  if (req.body.action === 'join') {
    const updated = await Model.findOneAndUpdate({ _id: key, cancelled: false, startsAt: { $gt: new Date() }, attendees: { $ne: user }, $expr: { $lt: [{ $size: '$attendees' }, '$capacity'] } }, { $addToSet: { attendees: user } }, { new: true });
    if (!updated) fail(409, 'Event is full, unavailable or already joined');
    return updated;
  }
  if (req.body.action === 'leave') return Model.findOneAndUpdate({ _id: key, startsAt: { $gt: new Date() } }, { $pull: { attendees: user } }, { new: true });
  if (req.body.action === 'cancel') return ownedUpdate(key, user, { cancelled: true });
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
