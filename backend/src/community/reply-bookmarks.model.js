const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  post: ref('Post'),
  comment: ref('Comment'),
  reason: { type: String, required: true, maxlength: 500 },
  completed: { type: Boolean, default: false }
});

record.index({ owner: 1, comment: 1 }, { unique: true });
record.index({ owner: 1, completed: 1, updatedAt: -1 });
module.exports = mongoose.model('ForumReplyBookmarks', record);
