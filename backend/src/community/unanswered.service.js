const { Post } = require('../models/Post');
const Comment = require('../models/Comment');

async function findDiscussions({ match, offset, userId }) {
  const rows = await Post.aggregate([
    { $match: match },
    { $sort: { createdAt: -1, _id: -1 } },
    { $limit: 500 },
    { $lookup: { from: Comment.collection.name, localField: '_id', foreignField: 'post', as: 'replies', pipeline: [{ $limit: 1 }, { $project: { _id: 1 } }] } },
    { $match: { 'replies.0': { $exists: false } } },
    { $project: { title: 1, category: 1, createdAt: 1 } },
    { $skip: offset }, { $limit: 20 }
  ]);
  return rows.map(row => ({ ...row, detail: 'No replies yet' }));
}

module.exports = { findDiscussions };
