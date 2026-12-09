const { createRouter } = require('./workspace-engine');
const { Model, spec } = require('./discussion-collections.model');
const { Post } = require('../models/Post');
const { fail } = require('./common');
const hooks = {
  beforeItem(record, values, existing) {
    if (record.items.some(item => String(item.post) === values.post && String(item._id) !== String(existing?._id))) fail(409, 'Discussion already in collection');
  },
  async insights(record) {
    const posts = await Post.find({ _id: { $in: record.items.map(item => item.post) } }).select('title category').lean();
    const categories = {};
    for (const post of posts) categories[post.category] = (categories[post.category] || 0) + 1;
    return { categories, unavailable: record.items.length - posts.length, unread: record.items.filter(item => !item.done).length };
  }
};
module.exports = createRouter(Model, spec, hooks);
