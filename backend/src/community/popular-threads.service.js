const { Post } = require('../models/Post');
const Reaction = require('../models/Reaction');

async function findDiscussions({ match, offset, userId }) {
  const rows = await Post.aggregate([
    { $match: match }, { $sort: { createdAt: -1, _id: -1 } }, { $limit: 500 },
    { $lookup: { from: Reaction.collection.name, localField: '_id', foreignField: 'target', as: 'counts', pipeline: [{ $match: { targetType: 'Post' } }, { $count: 'total' }] } },
    { $set: { count: { $ifNull: [{ $arrayElemAt: ['$counts.total', 0] }, 0] } } },
    { $match: { count: { $gt: 0 } } },
    { $sort: { count: -1, createdAt: -1, _id: -1 } },
    { $project: { title: 1, category: 1, createdAt: 1, count: 1 } },
    { $skip: offset }, { $limit: 20 }
  ]);
  return rows.map(row => ({ ...row, detail: `${row.count} reactions` }));
}

module.exports = { findDiscussions };
