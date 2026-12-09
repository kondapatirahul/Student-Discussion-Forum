const Group = require('./study-groups.model');
async function report(user, since) {
  const groups = await Group.find({ $or: [{ owner: user }, { members: user }], updatedAt: { $gte: since } })
    .select('name owner members closed updatedAt').sort({ updatedAt: -1 }).limit(100).lean();
  return groups.map(group => ({ label: group.name, metrics: {
    Members: new Set([String(group.owner), ...group.members.map(String)]).size,
    Role: String(group.owner) === String(user) ? 'Owner' : 'Member',
    Status: group.closed ? 'Closed' : 'Open', Updated: group.updatedAt.toISOString().slice(0, 10)
  } }));
}
module.exports = { report };
