const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  subject: { type: String, required: true, maxlength: 120 },
  topic: { type: String, required: true, maxlength: 3000 },
  examDate: { type: Date, required: true },
  room: { type: String, required: true, maxlength: 150 },
  confidence: { type: Number, required: true, min: 0, max: 10 },
  status: { type: String, enum: ["upcoming", "preparing", "missed", "completed"], default: 'upcoming' },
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
module.exports = mongoose.model('CommunityExamCalendar', record);
