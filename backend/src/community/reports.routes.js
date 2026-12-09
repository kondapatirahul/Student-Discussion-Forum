const router = require('express').Router();
const Report = require('./reports.model');
const { authenticate, active, wrap, id, text, page, post, ok, fail } = require('./common');
router.use(authenticate, active);
router.get('/', wrap(async (req, res) => {
  const { skip, limit } = page(req.query);
  const filter = req.query.queue === 'true' && req.user.role === 'admin' ? { status: 'pending' } : { reporter: req.user.id };
  ok(res, await Report.find(filter).select('-reporter -reviewer').populate('post', 'title').sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean());
}));
router.post('/', wrap(async (req, res) => {
  const target = await post(req.body.postId);
  if (String(target.author) === req.user.id) fail(400, 'You cannot report your own discussion');
  if (!['spam', 'harassment', 'misinformation', 'other'].includes(req.body.reason)) fail(400, 'Select a valid reason');
  try {
    const row = await Report.create({ reporter: req.user.id, post: target._id, reason: req.body.reason, detail: text(req.body.detail ?? '', 1000) });
    ok(res, { id: row._id, status: row.status }, 201);
  } catch (error) {
    if (error.code === 11000) fail(409, 'You have already reported this discussion');
    throw error;
  }
}));
router.patch('/:id', wrap(async (req, res) => {
  if (req.user.role !== 'admin') fail(403, 'Administrator access required');
  if (!['reviewed', 'dismissed'].includes(req.body.status)) fail(400, 'Invalid resolution');
  const row = await Report.findOneAndUpdate({ _id: id(req.params.id), status: 'pending' }, { $set: { status: req.body.status, reviewer: req.user.id, reviewedAt: new Date() } }, { new: true });
  if (!row) fail(409, 'Report already resolved or unavailable');
  ok(res, { status: row.status });
}));
module.exports = router;
