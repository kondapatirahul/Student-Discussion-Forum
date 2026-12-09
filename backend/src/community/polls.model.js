const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const record = schema({
  owner: ref('User'),
  question: { type: String, required: true, maxlength: 200 },
  options: [{ type: String, maxlength: 100 }],
  votes: [{ _id: false, user: ref('User'), choice: Number }],
  closed: { type: Boolean, default: false }
});
record.index({ owner: 1, createdAt: -1 });
record.index({ createdAt: -1, _id: -1 });
module.exports = mongoose.model('CommunityPolls', record);
