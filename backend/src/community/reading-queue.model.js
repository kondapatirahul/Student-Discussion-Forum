const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  post: ref('Post'),
  
  priority: { type: String, required: true, enum: ["Low", "Normal", "High"] },
  completed: { type: Boolean, default: false }
});

record.index({ owner: 1, post: 1 }, { unique: true });
record.index({ owner: 1, completed: 1, updatedAt: -1 });
module.exports = mongoose.model('ForumReadingQueue', record);
