const router = require('express').Router();
const Model = require('./flashcards.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);

function validate(body) {
  const question = text(body.question, 300, 1);
  const answer = text(body.answer, 3000, 1);
  const subject = text(body.subject, 100, 1);
  return { question, answer, subject };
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
  if (req.query.due === 'true') filter.nextReviewAt = { $lte: new Date() };
  if (req.query.search) {
    const search = text(req.query.search, 100, 1);
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = ["question", "answer", "subject"].map(field => ({ [field]: { $regex: escaped, $options: 'i' } }));
  }
  const { skip, limit } = page(req.query);
  const rows = await Model.find(filter).sort({ nextReviewAt: 1, _id: 1 }).skip(skip).limit(limit).lean();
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
  if (action === 'review') {
    if (!['again', 'good', 'easy'].includes(req.body.rating)) fail(400, 'Invalid rating');
    const row = await Model.findOne(filter);
    if (!row) fail(404, 'Card not found');
    const streak = req.body.rating === 'again' ? 0 : row.streak + 1;
    const days = req.body.rating === 'again' ? 0 : Math.min(90, Math.pow(2, Math.min(streak, 6)) * (req.body.rating === 'easy' ? 2 : 1));
    const delay = days ? days * 86400000 : 600000;
    const updated = await Model.findOneAndUpdate({ ...filter, reviewCount: row.reviewCount }, { $set: { streak, nextReviewAt: new Date(Date.now() + delay), lastReviewAt: new Date() }, $inc: { reviewCount: 1 } }, { new: true });
    if (!updated) fail(409, 'Card was already reviewed; reload');
    return ok(res, updated);
  }
  fail(400, 'Unknown action');
}));
router.delete('/:id', wrap(async (req, res) => {
  const row = await Model.findOneAndDelete(scope(req));
  if (!row) fail(404, 'Record not found');
  ok(res, { removed: true });
}));
module.exports = router;
