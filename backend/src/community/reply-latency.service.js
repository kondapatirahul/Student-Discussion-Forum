const mongoose = require('mongoose');
const { Post } = require('../models/Post');
async function report(user, since) {
  const rows = await Post.aggregate([
    { $match: { author: new mongoose.Types.ObjectId(user), createdAt: { $gte: since } } },
    { $sort: { createdAt: -1 } }, { $limit: 100 },
    { $lookup: { from: 'comments', let: { thread: '$_id', owner: '$author' }, pipeline: [
      { $match: { $expr: { $and: [{ $eq: ['$post', '$$thread'] }, { $ne: ['$author', '$$owner'] }] } } },
      { $sort: { createdAt: 1 } }, { $limit: 1 }, { $project: { createdAt: 1 } }
    ], as: 'firstReply' } }
  ]);
  return rows.map(row => ({ label: row.title, postId: row._id,
    metrics: { 'First reply (hours)': row.firstReply.length ? Math.max(0, Math.round((row.firstReply[0].createdAt - row.createdAt) / 360000) / 10) : 'Awaiting reply',
      Published: row.createdAt.toISOString().slice(0, 10) } }));
}
module.exports = { report };
