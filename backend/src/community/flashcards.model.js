const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  question: { type: String, required: true, maxlength: 300 },
  answer: { type: String, required: true, maxlength: 3000 },
  subject: { type: String, required: true, maxlength: 100 },
  reviewCount: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  nextReviewAt: { type: Date, default: Date.now },
  lastReviewAt: Date
});
record.index({ owner: 1, updatedAt: -1 });
module.exports = mongoose.model('CommunityFlashcard', record);
