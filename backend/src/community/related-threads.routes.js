const router = require('express').Router();
const { authenticate, active, wrap, id, text, page, post, ok, fail } = require('./common');
router.use(authenticate, active);
const { related } = require('./related-threads.service');
router.get('/:postId', wrap(async (req, res) => {
  const source = await post(req.params.postId);
  const { skip, limit } = page(req.query);
  ok(res, { title: source.title, rows: await related(source, skip, limit) });
}));
module.exports = router;
