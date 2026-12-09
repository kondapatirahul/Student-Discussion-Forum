const { createDiscoveryRouter } = require('./discovery-router');
const { findDiscussions } = require('./my-conversations.service');

module.exports = createDiscoveryRouter(findDiscussions);
