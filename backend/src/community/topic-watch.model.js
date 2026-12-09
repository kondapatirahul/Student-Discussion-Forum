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
      "key": "description",
      "label": "Purpose",
      "type": "long",
      "max": 1000
    }
  ],
  "items": [
    {
      "key": "keyword",
      "label": "Keyword",
      "type": "text",
      "max": 80
    },
    {
      "key": "category",
      "label": "Category",
      "type": "choice",
      "options": [
        "Any",
        "Programming",
        "Academics",
        "Projects",
        "Campus Life",
        "Placements",
        "General"
      ]
    },
    {
      "key": "days",
      "label": "Look back (days)",
      "type": "number",
      "min": 1,
      "max": 90
    }
  ]
};
module.exports = { spec, Model: createModel('CommunityTopicWatch', spec) };
