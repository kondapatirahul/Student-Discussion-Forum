const router = require('express').Router();
const Draft = require('./drafts.model');
const { POST_CATEGORIES } = require('../models/Post');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);
function fields(body) {
  const category = body.category || 'General';
  if (!POST_CATEGORIES.includes(category)) fail(400, 'Unknown category');
  return { title: text(body.title ?? '', 140), content: text(body.content ?? '', 10000), category };
}
router.get('/', wrap(async (req, res) => {
  const { skip, limit } = page(req.query);
  ok(res, await Draft.find({ owner: req.user.id }).sort({ updatedAt: -1, _id: -1 }).skip(skip).limit(limit).lean());
}));
router.post('/', wrap(async (req, res) => {
  ok(res, await Draft.create({ ...fields(req.body), owner: req.user.id }), 201);
}));
router.patch('/:id', wrap(async (req, res) => {
  const revision = req.body.revision;
  if (!Number.isSafeInteger(revision) || revision < 1) fail(400, 'Invalid revision');
  const row = await Draft.findOneAndUpdate({ _id: id(req.params.id), owner: req.user.id, revision }, { $set: fields(req.body), $inc: { revision: 1 } }, { new: true, runValidators: true });
  if (!row) fail(409, 'Draft changed or no longer exists. Reload before editing.');
  ok(res, row);
}));
router.delete('/:id', wrap(async (req, res) => {
  if (!await Draft.findOneAndDelete({ _id: id(req.params.id), owner: req.user.id })) fail(404, 'Draft not found');
  ok(res, { removed: true });
}));
module.exports = router;
