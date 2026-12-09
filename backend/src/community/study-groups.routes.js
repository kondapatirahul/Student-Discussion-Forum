const router = require('express').Router();
const Group = require('./study-groups.model');
const { authenticate, active, wrap, id, text, page, ok, fail } = require('./common');
router.use(authenticate, active);
router.get('/', wrap(async (req, res) => {
  const { skip, limit } = page(req.query);
  const filter = req.query.mine === 'true' ? { members: req.user.id } : { closed: false };
  const rows = await Group.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean();
  ok(res, rows.map(({ members, owner, ...row }) => ({ ...row, memberCount: members.length, joined: members.some(member => String(member) === req.user.id), owned: String(owner) === req.user.id })));
}));
router.post('/', wrap(async (req, res) => {
  const group = await Group.create({ owner: req.user.id, members: [req.user.id], name: text(req.body.name, 80, 3), description: text(req.body.description, 1000, 10) });
  ok(res, { id: group._id }, 201);
}));
router.put('/:id/membership', wrap(async (req, res) => {
  const group = await Group.findOneAndUpdate({ _id: id(req.params.id), closed: false, $or: [{ members: req.user.id }, { 'members.49': { $exists: false } }] }, { $addToSet: { members: req.user.id } }, { new: true });
  if (!group) fail(409, 'Group is closed, full, or unavailable');
  ok(res, { joined: true });
}));
router.delete('/:id/membership', wrap(async (req, res) => {
  const group = await Group.findOneAndUpdate({ _id: id(req.params.id), owner: { $ne: req.user.id }, members: req.user.id }, { $pull: { members: req.user.id } }, { new: true });
  if (!group) fail(409, 'Membership unavailable or you own this group');
  ok(res, { joined: false });
}));
router.patch('/:id', wrap(async (req, res) => {
  if (typeof req.body.closed !== 'boolean') fail(400, 'Expected closed status');
  const group = await Group.findOneAndUpdate({ _id: id(req.params.id), owner: req.user.id }, { $set: { closed: req.body.closed } }, { new: true });
  if (!group) fail(404, 'Owned group not found');
  ok(res, { closed: group.closed });
}));
module.exports = router;
