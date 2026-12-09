const express = require('express');
const mongoose = require('mongoose');
const { POST_CATEGORIES } = require('../models/Post');
const { authenticate, active, wrap, fail, page, ok, text } = require('./common');

function createDiscoveryRouter(findDiscussions) {
  const router = express.Router();
  router.use(authenticate, active);
  router.get('/', wrap(async (req, res) => {
    const category = req.query.category || '';
    if (category && !POST_CATEGORIES.includes(category)) fail(400, 'Invalid category');
    const days = Number(req.query.days || 30);
    if (![7, 30, 90, 365].includes(days)) fail(400, 'Invalid date range');
    const search = text(req.query.search || '', 100);
    const match = { createdAt: { $gte: new Date(Date.now() - days * 86400000) } };
    if (category) match.category = category;
    if (search) match.title = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const paging = page(req.query);
    const rows = await findDiscussions({ match, offset: paging.skip, userId: new mongoose.Types.ObjectId(req.user.id) });
    return ok(res, rows);
  }));
  return router;
}
module.exports = { createDiscoveryRouter };
