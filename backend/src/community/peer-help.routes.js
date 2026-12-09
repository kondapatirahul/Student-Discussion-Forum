const router = require('express').Router();
const Model = require('./peer-help.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);
function validate(req) {
  return { title: text(req.body.title, 120, 3), subject: text(req.body.subject, 60, 2), details: text(req.body.details, 2000, 10) };
}
function present(row, user) {
  const owned = String(row.owner) === user;
  const { volunteers, ...safe } = row;
  return { ...safe, owned, volunteering: volunteers.some(x => String(x) === user), count: volunteers.length, candidates: owned ? volunteers.map(String) : [], accepted: owned || String(row.accepted) === user ? row.accepted : null, assigned: Boolean(row.accepted) };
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
  if (req.body.action === 'volunteer') {
    const updated = await Model.findOneAndUpdate({ _id: key, owner: { $ne: user }, resolved: false, accepted: null, volunteers: { $ne: user }, $expr: { $lt: [{ $size: '$volunteers' }, 30] } }, { $addToSet: { volunteers: user } }, { new: true });
    if (!updated) fail(409, 'Request unavailable or already volunteered');
    return updated;
  }
  if (req.body.action === 'withdraw') return Model.findOneAndUpdate({ _id: key, accepted: { $ne: user } }, { $pull: { volunteers: user } }, { new: true });
  if (req.body.action === 'accept') {
    const candidate = id(req.body.candidate);
    const updated = await Model.findOneAndUpdate({ _id: key, owner: user, resolved: false, accepted: null, volunteers: candidate }, { $set: { accepted: candidate } }, { new: true });
    if (!updated) fail(409, 'Candidate unavailable or already assigned');
    return updated;
  }
  if (req.body.action === 'resolve') return ownedUpdate(key, user, { resolved: true });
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
