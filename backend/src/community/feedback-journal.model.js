const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  title: { type: String, required: true, maxlength: 150 },
  source: { type: String, required: true, maxlength: 120 },
  feedback: { type: String, required: true, maxlength: 3000 },
  actionPlan: { type: String, required: true, maxlength: 3000 },
  reviewDate: { type: Date, required: true },
  status: { type: String, enum: ["received", "planned", "acting", "reviewed", "closed"], default: 'received' },
  revision: { type: Number, default: 0, min: 0 },
  history: [{
    from: String,
    to: String,
    at: Date,
    _id: false
  }]
});
record.index({ owner: 1, updatedAt: -1, _id: -1 });
record.index({ owner: 1, status: 1 });
module.exports = mongoose.model('CommunityFeedbackJournal', record);
