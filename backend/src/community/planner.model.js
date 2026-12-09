const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const record = schema({
  owner: ref('User'),
  title: { type: String, required: true, maxlength: 120 },
  notes: { type: String, maxlength: 1500 },
  dueAt: { type: Date, required: true },
  priority: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
  completedAt: { type: Date, default: null }
});
record.index({ owner: 1, createdAt: -1 });
record.index({ createdAt: -1, _id: -1 });
module.exports = mongoose.model('CommunityPlanner', record);
