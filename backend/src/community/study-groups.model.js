const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const group = schema({
  owner: ref('User'),
  name: { type: String, required: true, minlength: 3, maxlength: 80 },
  description: { type: String, required: true, maxlength: 1000 },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  closed: { type: Boolean, default: false }
});
group.index({ closed: 1, createdAt: -1 });
group.index({ members: 1 });
module.exports = mongoose.model('CommunityStudyGroup', group);
