const { createModel } = require('./workspace-engine');
const spec = {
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
  ]
};
module.exports = { spec, Model: createModel('CommunityStudyChecklists', spec) };
