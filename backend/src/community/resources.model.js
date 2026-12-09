const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const record = schema({
  owner: ref('User'),
  title: { type: String, required: true, maxlength: 120 },
  url: { type: String, required: true, maxlength: 2048 },
  description: { type: String, required: true, maxlength: 1000 },
  subject: { type: String, required: true, maxlength: 60 },
  recommendations: [mongoose.Schema.Types.ObjectId],
  archived: { type: Boolean, default: false }
});
record.index({ owner: 1, createdAt: -1 });
record.index({ createdAt: -1, _id: -1 });
module.exports = mongoose.model('CommunityResources', record);
