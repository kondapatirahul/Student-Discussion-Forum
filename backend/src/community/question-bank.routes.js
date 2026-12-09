const { createRouter } = require('./workspace-engine');
const { Model, spec } = require('./question-bank.model');
const { fail } = require('./common');
const hooks = {
  beforeItem(record, values, existing) {
    if (record.items.some(item => item.question.toLowerCase() === values.question.toLowerCase() && String(item._id) !== String(existing?._id))) fail(409, 'Question already exists');
  },
  async insights(record) {
    const pending = record.items.filter(item => !item.done);
    const rank = { Low: 0, Medium: 1, High: 2 };
    pending.sort((a, b) => rank[a.confidence] - rank[b.confidence] || b.marks - a.marks);
    return { totalMarks: record.items.reduce((sum, item) => sum + item.marks, 0), practicedMarks: record.items.filter(item => item.done).reduce((sum, item) => sum + item.marks, 0), priorities: pending.slice(0, 5).map(item => ({ question: item.question, marks: item.marks, confidence: item.confidence })) };
  }
};
module.exports = createRouter(Model, spec, hooks);
