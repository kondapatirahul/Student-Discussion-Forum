const router = require('express').Router();
const { authenticate, active, wrap, id, text, page, post, ok, fail } = require('./common');
router.use(authenticate, active);
const { searchReplies } = require('./reply-search.service');
router.get('/', wrap(async (req, res) => {
  const phrase = text(req.query.search, 80, 3);
  const { skip, limit } = page(req.query);
  ok(res, await searchReplies({ phrase, offset: skip, limit }));
}));
module.exports = router;
