const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const report = schema({
  reporter: ref('User'),
  post: ref('Post'),
  reason: { type: String, enum: ['spam', 'harassment', 'misinformation', 'other'], required: true },
  detail: { type: String, maxlength: 1000, default: '' },
  status: { type: String, enum: ['pending', 'reviewed', 'dismissed'], default: 'pending' },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date
});
report.index({ reporter: 1, post: 1 }, { unique: true });
report.index({ status: 1, createdAt: -1 });
module.exports = mongoose.model('CommunityReport', report);
