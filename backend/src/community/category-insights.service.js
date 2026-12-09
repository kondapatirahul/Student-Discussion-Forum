const { Post, POST_CATEGORIES } = require('../models/Post');
const Comment = require('../models/Comment');
async function report(user, since) {
  const posts = await Post.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: '$category', posts: { $sum: 1 }, authors: { $addToSet: '$author' } } }
  ]);
  const replies = await Comment.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $lookup: { from: 'posts', localField: 'post', foreignField: '_id', as: 'thread' } },
    { $unwind: '$thread' },
    { $group: { _id: '$thread.category', replies: { $sum: 1 } } }
  ]);
  return POST_CATEGORIES.map(category => {
    const entry = posts.find(row => row._id === category);
    return { label: category, metrics: { Posts: entry?.posts || 0,
      Authors: entry?.authors.length || 0, Replies: replies.find(row => row._id === category)?.replies || 0 } };
  });
}
module.exports = { report };
