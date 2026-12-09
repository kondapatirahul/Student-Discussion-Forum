const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const answer = schema({ post: ref('Post'), comment: ref('Comment'), owner: ref('User') });
answer.index({ post: 1 }, { unique: true });
answer.index({ owner: 1, updatedAt: -1 });
module.exports = mongoose.model('AcceptedAnswer', answer);
