const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const following = schema({ owner: ref('User'), author: ref('User') });
following.index({ owner: 1, author: 1 }, { unique: true });
following.index({ owner: 1, createdAt: -1 });
module.exports = mongoose.model('CommunityFollowing', following);
