const { createRouter } = require('./workspace-engine');
const { Model, spec } = require('./study-checklists.model');
const hooks = {
  async insights(record) {
    const outstanding = record.items.filter(item => !item.done);
    const rank = { High: 0, Medium: 1, Low: 2 };
    outstanding.sort((a, b) => rank[a.priority] - rank[b.priority] || a.minutes - b.minutes);
    return {
      plannedMinutes: record.items.reduce((sum, item) => sum + item.minutes, 0),
      remainingMinutes: outstanding.reduce((sum, item) => sum + item.minutes, 0),
      nextTasks: outstanding.slice(0, 5).map(item => ({ task: item.task, minutes: item.minutes, priority: item.priority }))
    };
  }
};
module.exports = createRouter(Model, spec, hooks);
