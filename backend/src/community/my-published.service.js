const { Post } = require('../models/Post');
const Comment = require('../models/Comment');
const Reaction = require('../models/Reaction');

async function findDiscussions({ match, offset, userId }) {
  const rows = await Post.aggregate([
    { $match: { ...match, author: userId } },
    { $sort: { createdAt: -1, _id: -1 } }, { $skip: offset }, { $limit: 20 },
    { $lookup: { from: Comment.collection.name, localField: '_id', foreignField: 'post', as: 'replies', pipeline: [{ $count: 'total' }] } },
    { $lookup: { from: Reaction.collection.name, localField: '_id', foreignField: 'target', as: 'likes', pipeline: [{ $match: { targetType: 'Post' } }, { $count: 'total' }] } },
    { $project: { title: 1, category: 1, createdAt: 1, replies: { $ifNull: [{ $arrayElemAt: ['$replies.total', 0] }, 0] }, likes: { $ifNull: [{ $arrayElemAt: ['$likes.total', 0] }, 0] } } }
  ]);
  return rows.map(row => ({ ...row, detail: `${row.replies} replies · ${row.likes} reactions` }));
}

module.exports = { findDiscussions };
