const { Post } = require('../models/Post');
const ignored = new Set(['the','and','for','with','how','what','why','this','that','from','are','can','you','your','about']);
function terms(title) {
  return [...new Set(title.toLowerCase().match(/[a-z0-9]{3,}/g) || [])].filter(word => !ignored.has(word));
}
function relevance(source, candidate) {
  const words = new Set(terms(candidate.title));
  return terms(source.title).filter(word => words.has(word));
}
async function related(source, offset, limit) {
  const candidates = await Post.find({ _id: { $ne: source._id }, category: source.category }).select('title category createdAt').sort({ createdAt: -1, _id: -1 }).limit(500).lean();
  return candidates.map(row => ({ ...row, matchingTerms: relevance(source, row) })).sort((a,b) => b.matchingTerms.length - a.matchingTerms.length || new Date(b.createdAt) - new Date(a.createdAt)).slice(offset, offset + limit);
}
module.exports = { related, terms, relevance };
