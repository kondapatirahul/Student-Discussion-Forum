const router = require('express').Router();
const Model = require('./course-notes.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);

function validate(body) {
  const title = text(body.title, 140, 1);
  const course = text(body.course, 100, 1);
  const content = text(body.content, 10000, 1);
  return { title, course, content };
}
function scope(req) {
  return { owner: req.user.id, _id: id(req.params.id) };
}
async function update(res, filter, changes) {
  const row = await Model.findOneAndUpdate(filter, { $set: changes }, { new: true, runValidators: true });
  if (!row) fail(404, 'Record not found or changed');
  return ok(res, row);
}
router.get('/', wrap(async (req, res) => {
  const filter = { owner: req.user.id };
  if (req.query.pinned === 'true') filter.pinned = true;
  if (req.query.search) {
    const search = text(req.query.search, 100, 1);
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = ["title", "course", "content"].map(field => ({ [field]: { $regex: escaped, $options: 'i' } }));
  }
  const { skip, limit } = page(req.query);
  const rows = await Model.find(filter).sort({ pinned: -1, updatedAt: -1, _id: -1 }).skip(skip).limit(limit).lean();
  ok(res, rows);
}));

router.post('/', wrap(async (req, res) => {
  const row = await Model.create({ ...validate(req.body), owner: req.user.id });
  ok(res, row, 201);
}));
router.put('/:id', wrap(async (req, res) => {
  const filter = scope(req);
  const values = validate(req.body);
  return update(res, filter, values);
}));
router.patch('/:id', wrap(async (req, res) => {
  const filter = scope(req);
  const action = req.body.action;
  if (action === 'pin') {
    if (typeof req.body.value !== 'boolean') fail(400, 'Expected a boolean');
    return update(res, filter, { pinned: req.body.value });
  }
  fail(400, 'Unknown action');
}));
router.delete('/:id', wrap(async (req, res) => {
  const row = await Model.findOneAndDelete(scope(req));
  if (!row) fail(404, 'Record not found');
  ok(res, { removed: true });
}));
module.exports = router;
