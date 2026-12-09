const router = require('express').Router();
const { authenticate, active, wrap, id, text, page, post, ok, fail } = require('./common');
const Record = require('./thread-reminders.model');


router.use(authenticate, active);

function validate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail(400, 'Choose a valid date');
  const date = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) fail(400, 'Invalid date');
  return date;
}

router.get('/', wrap(async (req, res) => {
  const query = { owner: req.user.id };
  if (req.query.status === 'open') query.completed = false;
  else if (req.query.status === 'done') query.completed = true;
  else if (req.query.status && req.query.status !== 'all') fail(400, 'Invalid status');
  const { skip, limit } = page(req.query);
  const rows = await Record.find(query)
    .sort({ dueAt: 1, updatedAt: -1, _id: -1 })
    .skip(skip).limit(limit)
    .populate('post', 'title category')
    
    .lean();
  ok(res, rows);
}));

router.put('/', wrap(async (req, res) => {
  const value = validate(req.body.dueAt);
  const discussion = await post(req.body.targetId);
  const target = { post: discussion._id };
  const query = { owner: req.user.id, post: target.post };
  const row = await Record.findOneAndUpdate(query, {
    $set: { ...target, dueAt: value },
    $setOnInsert: { completed: false }
  }, { upsert: true, new: true, runValidators: true });
  ok(res, row);
}));

router.patch('/:id', wrap(async (req, res) => {
  const changes = {};
  if (Object.hasOwn(req.body, 'dueAt')) changes.dueAt = validate(req.body.dueAt);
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
