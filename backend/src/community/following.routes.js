const router = require('express').Router();
const Following = require('./following.model');
const User = require('../models/User');
const { Post } = require('../models/Post');
const { authenticate, active, wrap, id, page, post, ok, fail } = require('./common');
router.use(authenticate, active);
router.get('/', wrap(async (req, res) => {
  const { skip, limit } = page(req.query);
  ok(res, await Following.find({ owner: req.user.id }).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).populate('author', 'name').lean());
}));
router.get('/feed', wrap(async (req, res) => {
  const { skip, limit } = page(req.query);
  const rows = await Following.find({ owner: req.user.id }).distinct('author');
  ok(res, await Post.find({ author: { $in: rows } }).select('title category createdAt author').populate('author', 'name').sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean());
}));
router.put('/post/:postId', wrap(async (req, res) => {
  const target = await post(req.params.postId);
  if (String(target.author) === req.user.id) fail(400, 'You cannot follow yourself');
  if (!await User.exists({ _id: target.author, isActive: true })) fail(404, 'Author unavailable');
  const row = await Following.findOneAndUpdate({ owner: req.user.id, author: target.author }, { $setOnInsert: { owner: req.user.id, author: target.author } }, { upsert: true, new: true });
  ok(res, row);
}));
router.delete('/:id', wrap(async (req, res) => {
  if (!await Following.findOneAndDelete({ _id: id(req.params.id), owner: req.user.id })) fail(404, 'Follow not found');
  ok(res, { removed: true });
}));
module.exports = router;
