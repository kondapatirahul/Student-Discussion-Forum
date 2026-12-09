const { createRouter } = require('./workspace-engine');
const { Model, spec } = require('./course-glossary.model');
const { fail } = require('./common');
const hooks = {
  beforeItem(record, values, existing) {
    if (record.items.some(item => item.term.toLowerCase() === values.term.toLowerCase() && String(item._id) !== String(existing?._id))) fail(409, 'Term already exists');
  },
  async insights(record) {
    const levels = {};
    for (const item of record.items) {
      const level = levels[item.difficulty] ||= { total: 0, learned: 0 };
      level.total++;
      if (item.done) level.learned++;
    }
    return { levels, missingExamples: record.items.filter(item => !item.example).map(item => item.term) };
  }
};
module.exports = createRouter(Model, spec, hooks);
