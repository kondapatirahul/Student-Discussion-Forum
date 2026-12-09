const { createDiscoveryRouter } = require('./discovery-router');
const { findDiscussions } = require('./my-published.service');

module.exports = createDiscoveryRouter(findDiscussions);
