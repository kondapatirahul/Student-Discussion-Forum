const router = require('express').Router();
const Model = require('./resources.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);
function validate(req) {
  let url;
  try { url = new URL(text(req.body.url, 2048, 5)); } catch { fail(400, 'Invalid web address'); }
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) fail(400, 'Use a public HTTP or HTTPS link');
  return { title: text(req.body.title, 120, 3), url: url.href, description: text(req.body.description, 1000, 3), subject: text(req.body.subject, 60, 2) };
}
function present(row, user) {
  const owned = String(row.owner) === user;
  const { recommendations, ...safe } = row;
  return { ...safe, owned, recommended: recommendations.some(x => String(x) === user), count: recommendations.length };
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
  if (req.body.action === 'recommend') {
    const updated = await Model.findOneAndUpdate({ _id: key, archived: false, recommendations: { $ne: user }, $expr: { $lt: [{ $size: '$recommendations' }, 1000] } }, { $addToSet: { recommendations: user } }, { new: true });
    if (!updated) fail(409, 'Resource unavailable or already recommended');
    return updated;
  }
  if (req.body.action === 'withdraw') return Model.findByIdAndUpdate(key, { $pull: { recommendations: user } }, { new: true });
  if (req.body.action === 'archive') return ownedUpdate(key, user, { archived: true });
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
