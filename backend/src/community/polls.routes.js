const router = require('express').Router();
const Model = require('./polls.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);
function validate(req) {
  const question = text(req.body.question, 200, 5);
  const options = text(req.body.options, 1000, 3).split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  if (options.length < 2 || options.length > 8 || new Set(options).size !== options.length || options.some(x => x.length > 100)) fail(400, 'Provide 2–8 distinct options, each at most 100 characters');
  return { question, options };
}
function present(row, user) {
  const owned = String(row.owner) === user;
  const counts = row.options.map((_, i) => row.votes.filter(v => v.choice === i).length);
  const vote = row.votes.find(v => String(v.user) === user);
  const { votes, ...safe } = row;
  return { ...safe, owned, counts, choice: vote ? vote.choice : null };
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
  if (req.body.action === 'vote') {
    const choice = req.body.choice;
    const target = await Model.findById(key).select('options closed').lean();
    if (!target || target.closed) fail(409, 'Poll is unavailable');
    if (!Number.isInteger(choice) || choice < 0 || choice >= target.options.length) fail(400, 'Invalid option');
    const updated = await Model.findOneAndUpdate({ _id: key, closed: false, 'votes.user': { $ne: user }, $expr: { $lt: [{ $size: '$votes' }, 1000] } }, { $push: { votes: { user, choice } } }, { new: true });
    if (!updated) fail(409, 'Already voted, closed or poll capacity reached');
    return updated;
  }
  if (req.body.action === 'close') return ownedUpdate(key, user, { closed: true });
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
