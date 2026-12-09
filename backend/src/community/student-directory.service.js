const User = require('../models/User');
const { Post } = require('../models/Post');
async function directory(search, skip, limit) {
  const filter = { isActive: true, role: 'student' };
  if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const users = await User.find(filter).select('name').sort({ name: 1, _id: 1 }).skip(skip).limit(limit).lean();
  return Promise.all(users.map(async student => ({ ...student, posts: await Post.countDocuments({ author: student._id }) })));
}
async function published(author, skip, limit) {
  return Post.find({ author }).select('title category createdAt').sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean();
}
module.exports = { directory, published };
