const Comment = require('../models/Comment');
async function searchReplies({ phrase, offset, limit }) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Comment.aggregate([
    { $match: { content: { $regex: escaped, $options: 'i' } } },
    { $sort: { createdAt: -1, _id: -1 } },
    { $lookup: { from: 'posts', localField: 'post', foreignField: '_id', as: 'thread' } },
    { $unwind: '$thread' },
    { $skip: offset }, { $limit: limit },
    { $lookup: { from: 'users', localField: 'author', foreignField: '_id', as: 'student' } },
    { $project: { content: 1, createdAt: 1, post: 1, title: '$thread.title', authorName: { $arrayElemAt: ['$student.name', 0] } } }
  ]).option({ maxTimeMS: 5000 });
}
module.exports = { searchReplies };
