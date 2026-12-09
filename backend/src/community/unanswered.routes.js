const { createDiscoveryRouter } = require('./discovery-router');
const { findDiscussions } = require('./unanswered.service');

module.exports = createDiscoveryRouter(findDiscussions);
