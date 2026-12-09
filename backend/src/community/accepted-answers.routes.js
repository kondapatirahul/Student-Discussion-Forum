const router = require('express').Router();
const { authenticate, active, wrap, id, text, page, post, ok, fail } = require('./common');
router.use(authenticate, active);
const Answer = require('./accepted-answers.model');
const Comment = require('../models/Comment');
router.get('/:postId', wrap(async (req, res) => {
  const target = await post(req.params.postId);
  const answer = await Answer.findOne({ post: target._id }).populate('comment', 'content author createdAt').lean();
  const replies = await Comment.find({ post: target._id }).select('content author createdAt').populate('author', 'name').sort({ createdAt: -1 }).limit(100).lean();
  ok(res, { answer: answer?.comment || null, replies, canEdit: String(target.author) === req.user.id, title: target.title });
}));
router.put('/:postId', wrap(async (req, res) => {
  const target = await post(req.params.postId);
  if (String(target.author) !== req.user.id) fail(403, 'Only the discussion owner can accept an answer');
  const reply = await Comment.findOne({ _id: id(req.body.commentId), post: target._id });
  if (!reply) fail(404, 'Reply not found in this discussion');
  if (String(reply.author) === req.user.id) fail(400, 'Choose a reply from another student');
  ok(res, await Answer.findOneAndUpdate({ post: target._id }, { $set: { comment: reply._id, owner: req.user.id } }, { upsert: true, new: true, runValidators: true }));
}));
router.delete('/:postId', wrap(async (req, res) => {
  const target = await post(req.params.postId);
  if (String(target.author) !== req.user.id) fail(403, 'Only the discussion owner can remove an answer');
  await Answer.deleteOne({ post: target._id });
  ok(res, { removed: true });
}));
module.exports = router;
