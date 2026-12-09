const router = require('express').Router();
const { authenticate, active, wrap, ok, fail } = require('./common');
const { report } = require('./participation-calendar.service');
router.use(authenticate, active);
router.get('/', wrap(async (req, res) => {
  const days = Number(req.query.days || 30);
  if (![7, 30, 90].includes(days)) fail(400, 'Choose 7, 30 or 90 days');
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - days + 1);
  ok(res, await report(req.user.id, since));
}));
module.exports = router;
