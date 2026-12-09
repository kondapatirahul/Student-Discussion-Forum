const { Post } = require('../models/Post');
const Comment = require('../models/Comment');

async function findDiscussions({ match, offset, userId }) {
  const posts = await Comment.distinct('post', { author: userId });
  const rows = await Post.find({ ...match, _id: { $in: posts } })
    .sort({ createdAt: -1, _id: -1 }).skip(offset).limit(20)
    .select('title category createdAt').lean();
  return rows.map(row => ({ ...row, detail: 'You participated in this discussion' }));
}

module.exports = { findDiscussions };
