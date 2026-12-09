const router = require('express').Router();
const Bookmark = require('./bookmarks.model');
const { authenticate, active, wrap, id, text, page, post, ok, fail } = require('./common');
router.use(authenticate, active);
router.get('/', wrap(async (req, res) => {
  const { skip, limit } = page(req.query);
  const rows = await Bookmark.find({ owner: req.user.id }).sort({ updatedAt: -1, _id: -1 }).skip(skip).limit(limit).populate('post', 'title category').lean();
  ok(res, rows);
}));
router.put('/:postId', wrap(async (req, res) => {
  const target = await post(req.params.postId);
  const note = text(req.body.note ?? '', 500);
  const row = await Bookmark.findOneAndUpdate({ owner: req.user.id, post: target._id }, { $set: { note } }, { upsert: true, new: true, runValidators: true });
  ok(res, row);
}));
router.delete('/:id', wrap(async (req, res) => {
  const row = await Bookmark.findOneAndDelete({ _id: id(req.params.id), owner: req.user.id });
  if (!row) fail(404, 'Bookmark not found');
  ok(res, { removed: true });
}));
module.exports = router;
