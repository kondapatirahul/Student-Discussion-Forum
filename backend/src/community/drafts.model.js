const mongoose = require('mongoose');
const { schema, ref } = require('./common');
const { POST_CATEGORIES } = require('../models/Post');
const draft = schema({
  owner: ref('User'),
  title: { type: String, maxlength: 140, default: '' },
  content: { type: String, maxlength: 10000, default: '' },
  category: { type: String, enum: POST_CATEGORIES, default: 'General' },
  revision: { type: Number, default: 1, min: 1 }
});
draft.index({ owner: 1, updatedAt: -1 });
module.exports = mongoose.model('CommunityDraft', draft);
