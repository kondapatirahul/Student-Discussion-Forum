const { createDiscoveryRouter } = require('./discovery-router');
const { findDiscussions } = require('./popular-threads.service');

module.exports = createDiscoveryRouter(findDiscussions);
