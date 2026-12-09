const router = require('express').Router();
const Model = require('./reading-list.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);

function validate(body) {
  const title = text(body.title, 180, 1);
  const author = text(body.author, 120, 1);
  const totalPages = body.totalPages;
  if (!Number.isInteger(totalPages) || totalPages < 1 || totalPages > 10000) fail(400, 'Total pages must be a whole number from 1 to 10000');
  const takeaways = text(body.takeaways, 5000, 1);
  return { title, author, totalPages, takeaways };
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
  if (req.query.unfinished === 'true') filter.finishedAt = null;
  if (req.query.search) {
    const search = text(req.query.search, 100, 1);
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = ["title", "author", "takeaways"].map(field => ({ [field]: { $regex: escaped, $options: 'i' } }));
  }
  const { skip, limit } = page(req.query);
  const rows = await Model.find(filter).sort({ updatedAt: -1, _id: -1 }).skip(skip).limit(limit).lean();
  ok(res, rows);
}));

router.post('/', wrap(async (req, res) => {
  const row = await Model.create({ ...validate(req.body), owner: req.user.id });
  ok(res, row, 201);
}));
router.put('/:id', wrap(async (req, res) => {
  const filter = scope(req);
  const values = validate(req.body);
  const current = await Model.findOne(filter);
  if (!current) fail(404, 'Record not found');
  if (values.totalPages < current.pagesRead) fail(400, 'Total pages cannot be below recorded progress');
  values.finishedAt = values.totalPages === current.pagesRead ? (current.finishedAt || new Date()) : null;
  filter.pagesRead = current.pagesRead;
  return update(res, filter, values);
}));
router.patch('/:id', wrap(async (req, res) => {
  const filter = scope(req);
  const action = req.body.action;
  if (action === 'progress') {
    const pagesRead = req.body.pagesRead;
    if (!Number.isInteger(pagesRead) || pagesRead < 0) fail(400, 'Enter a valid page count');
    const row = await Model.findOne(filter);
    if (!row) fail(404, 'Reading not found');
    if (pagesRead > row.totalPages) fail(400, 'Progress exceeds total pages');
    return update(res, { ...filter, totalPages: row.totalPages }, { pagesRead, finishedAt: pagesRead === row.totalPages ? (row.finishedAt || new Date()) : null });
  }
  fail(400, 'Unknown action');
}));
router.delete('/:id', wrap(async (req, res) => {
  const row = await Model.findOneAndDelete(scope(req));
  if (!row) fail(404, 'Record not found');
  ok(res, { removed: true });
}));
module.exports = router;
