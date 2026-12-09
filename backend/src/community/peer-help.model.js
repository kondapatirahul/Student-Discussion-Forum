const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const record = schema({
  owner: ref('User'),
  title: { type: String, required: true, maxlength: 120 },
  subject: { type: String, required: true, maxlength: 60 },
  details: { type: String, required: true, maxlength: 2000 },
  volunteers: [mongoose.Schema.Types.ObjectId],
  accepted: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  resolved: { type: Boolean, default: false }
});
record.index({ owner: 1, createdAt: -1 });
record.index({ createdAt: -1, _id: -1 });
module.exports = mongoose.model('CommunityPeerHelp', record);
