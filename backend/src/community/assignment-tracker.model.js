const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  title: { type: String, required: true, maxlength: 140 },
  course: { type: String, required: true, maxlength: 100 },
  details: { type: String, required: true, maxlength: 3000 },
  deadline: { type: Date, required: true },
  submittedAt: { type: Date, default: null },
  grade: { type: Number, min: 0, max: 100, default: null }
});
record.index({ owner: 1, updatedAt: -1 });
module.exports = mongoose.model('CommunityAssignment', record);
