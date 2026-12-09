(() => {
  const spec = {
  "slug": "study-checklists",
  "fields": [
    {
      "key": "title",
      "label": "Name",
      "type": "text",
      "max": 120
    },
    {
      "key": "objective",
      "label": "Study objective",
      "type": "long",
      "max": 1000
    }
  ],
  "items": [
    {
      "key": "task",
      "label": "Task",
      "type": "text",
      "max": 160
    },
    {
      "key": "minutes",
      "label": "Estimated minutes",
      "type": "number",
      "min": 1,
      "max": 600
    },
    {
      "key": "priority",
      "label": "Priority",
      "type": "choice",
      "options": [
        "High",
        "Medium",
        "Low"
      ]
    },
    {
      "key": "instructions",
      "label": "Instructions",
      "type": "long",
      "max": 1500,
      "required": false
    }
  ],
  "itemLabel": "Task",
  "completeLabel": "Complete task"
};
  spec.renderInsights = (output, data, C) => {
    output.append(C.element('p', `Planned: ${data.plannedMinutes} minutes | Remaining: ${data.remainingMinutes} minutes`), ...data.nextTasks.map(item => C.element('p', `${item.priority}: ${item.task} (${item.minutes} min)`)));
  };
  window.WorkspaceEngine.mount(spec);
})();
