const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  title: { type: String, required: true, maxlength: 150 },
  project: { type: String, required: true, maxlength: 100 },
  details: { type: String, required: true, maxlength: 3000 },
  blockers: { type: String, required: true, maxlength: 2000 },
  hours: { type: Number, required: true, min: 0, max: 24 },
  status: { type: String, enum: ["planned", "working", "blocked", "complete"], default: 'planned' },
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
module.exports = mongoose.model('CommunityProjectJournal', record);
