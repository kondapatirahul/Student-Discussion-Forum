const router = require('express').Router();
const { authenticate, active, wrap, id, text, page, post, ok, fail } = require('./common');
const Record = require('./reading-queue.model');


router.use(authenticate, active);

function validate(value) {
  if (!["Low", "Normal", "High"].includes(value)) fail(400, 'Choose a valid priority');
  return value;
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
    
    .lean();
  ok(res, rows);
}));

router.put('/', wrap(async (req, res) => {
  const value = validate(req.body.priority);
  const discussion = await post(req.body.targetId);
  const target = { post: discussion._id };
  const query = { owner: req.user.id, post: target.post };
  const row = await Record.findOneAndUpdate(query, {
    $set: { ...target, priority: value },
    $setOnInsert: { completed: false }
  }, { upsert: true, new: true, runValidators: true });
  ok(res, row);
}));

router.patch('/:id', wrap(async (req, res) => {
  const changes = {};
  if (Object.hasOwn(req.body, 'priority')) changes.priority = validate(req.body.priority);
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
