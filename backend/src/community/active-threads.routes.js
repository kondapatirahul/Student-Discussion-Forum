const { createDiscoveryRouter } = require('./discovery-router');
const { findDiscussions } = require('./active-threads.service');

module.exports = createDiscoveryRouter(findDiscussions);
