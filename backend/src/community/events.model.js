const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const record = schema({
  owner: ref('User'),
  title: { type: String, required: true, maxlength: 120 },
  details: { type: String, required: true, maxlength: 1500 },
  startsAt: { type: Date, required: true },
  capacity: { type: Number, required: true, min: 1, max: 200 },
  attendees: [mongoose.Schema.Types.ObjectId],
  cancelled: { type: Boolean, default: false }
});
record.index({ owner: 1, createdAt: -1 });
record.index({ createdAt: -1, _id: -1 });
module.exports = mongoose.model('CommunityEvents', record);
