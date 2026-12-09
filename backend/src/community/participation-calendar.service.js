const mongoose = require('mongoose');
const { Post } = require('../models/Post');
const Comment = require('../models/Comment');
const Reaction = require('../models/Reaction');
async function daily(Model, ownerField, owner, since) {
  return Model.aggregate([
    { $match: { [ownerField]: owner, createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } }, count: { $sum: 1 } } }
  ]);
}
async function report(user, since) {
  const owner = new mongoose.Types.ObjectId(user);
  const series = await Promise.all([daily(Post, 'author', owner, since), daily(Comment, 'author', owner, since), daily(Reaction, 'user', owner, since)]);
  const maps = series.map(rows => new Map(rows.map(row => [row._id, row.count])));
  const result = [];
  const now = new Date();
  for (const day = new Date(since); day <= now; day.setUTCDate(day.getUTCDate() + 1)) {
    const label = day.toISOString().slice(0, 10);
    result.push({ label, metrics: { Posts: maps[0].get(label) || 0, Replies: maps[1].get(label) || 0, Reactions: maps[2].get(label) || 0 } });
  }
  return result.reverse();
}
module.exports = { report };
