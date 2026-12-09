const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  title: { type: String, required: true, maxlength: 180 },
  author: { type: String, required: true, maxlength: 120 },
  totalPages: { type: Number, required: true, min: 1, max: 10000 },
  takeaways: { type: String, required: true, maxlength: 5000 },
  pagesRead: { type: Number, default: 0, min: 0 },
  finishedAt: { type: Date, default: null }
});
record.index({ owner: 1, updatedAt: -1 });
module.exports = mongoose.model('CommunityReading', record);
