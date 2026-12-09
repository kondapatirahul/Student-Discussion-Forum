const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  company: { type: String, required: true, maxlength: 150 },
  role: { type: String, required: true, maxlength: 150 },
  contact: { type: String, required: true, maxlength: 200 },
  notes: { type: String, required: true, maxlength: 3000 },
  appliedDate: { type: Date, required: true },
  status: { type: String, enum: ["saved", "applied", "interview", "offer", "accepted", "rejected", "withdrawn"], default: 'saved' },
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
module.exports = mongoose.model('CommunityInternshipLog', record);
