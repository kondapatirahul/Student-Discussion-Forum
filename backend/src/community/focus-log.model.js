const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  subject: { type: String, required: true, maxlength: 100 },
  minutes: { type: Number, required: true, min: 1, max: 480 },
  reflection: { type: String, required: true, maxlength: 2000 },
  sessionDate: { type: Date, default: Date.now },
  productive: { type: Boolean, default: false }
});
record.index({ owner: 1, updatedAt: -1 });
module.exports = mongoose.model('CommunityFocusLog', record);
