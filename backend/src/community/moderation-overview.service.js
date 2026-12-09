const Report = require('./reports.model');
async function report(user, since) {
  const rows = await Report.find({ reporter: user, createdAt: { $gte: since } })
    .select('post reason status createdAt reviewedAt').populate('post', 'title').sort({ createdAt: -1 }).limit(100).lean();
  return rows.map(row => ({ label: row.post?.title || 'Removed discussion',
    ...(row.post ? { postId: row.post._id } : {}), metrics: {
      Reason: row.reason, Status: row.status, Submitted: row.createdAt.toISOString().slice(0, 10),
      Reviewed: row.reviewedAt ? row.reviewedAt.toISOString().slice(0, 10) : 'Not yet reviewed'
    } }));
}
module.exports = { report };
