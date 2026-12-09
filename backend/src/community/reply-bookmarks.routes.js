const router = require('express').Router();
const { authenticate, active, wrap, id, text, page, post, ok, fail } = require('./common');
const Record = require('./reply-bookmarks.model');
const Comment = require('../models/Comment');

router.use(authenticate, active);

function validate(value) {
  return text(value, 500, 1);
}

router.get('/', wrap(async (req, res) => {
  const query = { owner: req.user.id };
  if (req.query.status === 'open') query.completed = false;
  else if (req.query.status === 'done') query.completed = true;
  else if (req.query.status && req.query.status !== 'all') fail(400, 'Invalid status');
  const { skip, limit } = page(req.query);
  const rows = await Record.find(query)
    .sort({  updatedAt: -1, _id: -1 })
    .skip(skip).limit(limit)
    .populate('post', 'title category')
    .populate('comment', 'content')
    .lean();
  ok(res, rows);
}));

router.put('/', wrap(async (req, res) => {
  const value = validate(req.body.reason);
  const reply = await Comment.findById(id(req.body.targetId)).select('post').lean();
  if (!reply) fail(404, 'Reply not found');
  const discussion = await post(String(reply.post));
  const target = { post: discussion._id, comment: reply._id };
  const query = { owner: req.user.id, comment: target.comment };
  const row = await Record.findOneAndUpdate(query, {
    $set: { ...target, reason: value },
    $setOnInsert: { completed: false }
  }, { upsert: true, new: true, runValidators: true });
  ok(res, row);
}));

router.patch('/:id', wrap(async (req, res) => {
  const changes = {};
  if (Object.hasOwn(req.body, 'reason')) changes.reason = validate(req.body.reason);
  if (Object.hasOwn(req.body, 'completed')) {
    if (typeof req.body.completed !== 'boolean') fail(400, 'Invalid completion value');
    changes.completed = req.body.completed;
  }
  if (!Object.keys(changes).length) fail(400, 'No changes supplied');
  const row = await Record.findOneAndUpdate({ _id: id(req.params.id), owner: req.user.id },
    { $set: changes }, { new: true, runValidators: true });
  if (!row) fail(404, 'Record not found');
  ok(res, row);
}));

router.delete('/:id', wrap(async (req, res) => {
  const row = await Record.findOneAndDelete({ _id: id(req.params.id), owner: req.user.id });
  if (!row) fail(404, 'Record not found');
  ok(res, { removed: true });
}));

module.exports = router;
