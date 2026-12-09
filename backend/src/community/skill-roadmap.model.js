const mongoose = require('mongoose');
const { schema, ref } = require('./common');

const record = schema({
  owner: ref('User'),
  skill: { type: String, required: true, maxlength: 120 },
  objective: { type: String, required: true, maxlength: 2000 },
  practice: { type: String, required: true, maxlength: 3000 },
  targetDate: { type: Date, required: true },
  progress: { type: Number, required: true, min: 0, max: 100 },
  status: { type: String, enum: ["planned", "learning", "paused", "mastered"], default: 'planned' },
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
module.exports = mongoose.model('CommunitySkillRoadmap', record);
