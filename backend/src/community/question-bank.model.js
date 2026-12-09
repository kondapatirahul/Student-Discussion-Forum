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
      "key": "subject",
      "label": "Subject",
      "type": "text",
      "max": 120
    }
  ],
  "items": [
    {
      "key": "question",
      "label": "Question",
      "type": "long",
      "max": 2000
    },
    {
      "key": "answer",
      "label": "Answer outline",
      "type": "long",
      "max": 4000
    },
    {
      "key": "marks",
      "label": "Marks",
      "type": "number",
      "min": 1,
      "max": 100
    },
    {
      "key": "confidence",
      "label": "Confidence",
      "type": "choice",
      "options": [
        "Low",
        "Medium",
        "High"
      ]
    }
  ]
};
module.exports = { spec, Model: createModel('CommunityQuestionBank', spec) };
