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
      "key": "course",
      "label": "Course",
      "type": "text",
      "max": 120
    }
  ],
  "items": [
    {
      "key": "term",
      "label": "Term",
      "type": "text",
      "max": 120
    },
    {
      "key": "definition",
      "label": "Definition",
      "type": "long",
      "max": 2000
    },
    {
      "key": "example",
      "label": "Example",
      "type": "long",
      "max": 2000,
      "required": false
    },
    {
      "key": "difficulty",
      "label": "Difficulty",
      "type": "choice",
      "options": [
        "Basic",
        "Intermediate",
        "Advanced"
      ]
    }
  ]
};
module.exports = { spec, Model: createModel('CommunityCourseGlossary', spec) };
