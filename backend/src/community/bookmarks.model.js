const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const bookmark = schema({
  owner: ref('User'),
  post: ref('Post'),
  note: { type: String, maxlength: 500, default: '' }
});
bookmark.index({ owner: 1, post: 1 }, { unique: true });
bookmark.index({ owner: 1, updatedAt: -1 });
module.exports = mongoose.model('CommunityBookmark', bookmark);
