const router = require('express').Router();
const { authenticate, active, wrap, id, text, page, post, ok, fail } = require('./common');
router.use(authenticate, active);
const Subscription = require('./thread-alerts.model');
const Comment = require('../models/Comment');
router.get('/', wrap(async (req, res) => {
  const { skip, limit } = page(req.query);
  const rows = await Subscription.find({ owner: req.user.id }).sort({ updatedAt: -1, _id: -1 }).skip(skip).limit(limit).populate('post', 'title category').lean();
  const results = await Promise.all(rows.map(async row => ({ ...row, unread: row.post ? await Comment.countDocuments({ post: row.post._id, createdAt: { $gt: row.seenAt }, author: { $ne: req.user.id } }) : 0 })));
  ok(res, results);
}));
router.put('/:postId', wrap(async (req, res) => {
  const target = await post(req.params.postId);
  ok(res, await Subscription.findOneAndUpdate({ owner: req.user.id, post: target._id }, { $setOnInsert: { seenAt: new Date() } }, { upsert: true, new: true }));
}));
router.patch('/:id', wrap(async (req, res) => {
  const row = await Subscription.findOneAndUpdate({ _id: id(req.params.id), owner: req.user.id }, { $max: { seenAt: new Date() } }, { new: true });
  if (!row) fail(404, 'Subscription not found');
  ok(res, row);
}));
router.delete('/:id', wrap(async (req, res) => {
  if (!await Subscription.findOneAndDelete({ _id: id(req.params.id), owner: req.user.id })) fail(404, 'Subscription not found');
  ok(res, { removed: true });
}));
module.exports = router;
