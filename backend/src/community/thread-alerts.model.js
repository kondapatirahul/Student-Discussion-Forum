const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const subscription = schema({ owner: ref('User'), post: ref('Post'), seenAt: { type: Date, required: true } });
subscription.index({ owner: 1, post: 1 }, { unique: true });
subscription.index({ owner: 1, updatedAt: -1 });
module.exports = mongoose.model('ThreadSubscription', subscription);
