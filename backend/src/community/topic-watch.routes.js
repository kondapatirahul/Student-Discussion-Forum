const { createRouter } = require('./workspace-engine');
const { Model, spec } = require('./topic-watch.model');
const { Post } = require('../models/Post');
const { fail } = require('./common');
const { escapeRegex } = require('./workspace-engine');
const hooks = {
  beforeItem(record, values, existing) {
    if (record.items.some(item => item.keyword.toLowerCase() === values.keyword.toLowerCase() && item.category === values.category && item.days === values.days && String(item._id) !== String(existing?._id))) fail(409, 'Search rule already exists');
  },
  async insights(record) {
    const rules = record.items.filter(item => !item.done).slice(0, 60);
    if (!rules.length) return { matches: [] };
    const conditions = rules.map(item => {
      const regex = new RegExp(escapeRegex(item.keyword), 'i');
      return { createdAt: { $gte: new Date(Date.now() - item.days * 86400000) }, ...(item.category === 'Any' ? {} : { category: item.category }), $or: [{ title: regex }, { content: regex }] };
    });
    const matches = await Post.find({ $or: conditions }).sort({ createdAt: -1 }).limit(30).select('title category createdAt').lean();
    return { matches };
  }
};
module.exports = createRouter(Model, spec, hooks);
