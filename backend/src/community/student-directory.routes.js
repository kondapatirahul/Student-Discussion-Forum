const router = require('express').Router();
const { authenticate, active, wrap, id, text, page, post, ok, fail } = require('./common');
router.use(authenticate, active);
const User = require('../models/User');
const { directory, published } = require('./student-directory.service');
router.get('/', wrap(async (req, res) => {
  const search = text(req.query.search ?? '', 80);
  const { skip, limit } = page(req.query);
  ok(res, await directory(search, skip, limit));
}));
router.get('/:id/posts', wrap(async (req, res) => {
  const author = id(req.params.id);
  if (!await User.exists({ _id: author, isActive: true, role: 'student' })) fail(404, 'Student unavailable');
  const { skip, limit } = page(req.query);
  ok(res, await published(author, skip, limit));
}));
module.exports = router;
