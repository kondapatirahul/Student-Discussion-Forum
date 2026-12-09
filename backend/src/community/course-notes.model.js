const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  title: { type: String, required: true, maxlength: 140 },
  course: { type: String, required: true, maxlength: 100 },
  content: { type: String, required: true, maxlength: 10000 },
  pinned: { type: Boolean, default: false }
});
record.index({ owner: 1, updatedAt: -1 });
module.exports = mongoose.model('CommunityCourseNote', record);
