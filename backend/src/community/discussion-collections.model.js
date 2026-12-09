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
      "key": "purpose",
      "label": "Purpose",
      "type": "long",
      "max": 1000
    }
  ],
  "items": [
    {
      "key": "label",
      "label": "Discussion label",
      "type": "text",
      "max": 120
    },
    {
      "key": "post",
      "label": "Discussion ID",
      "type": "post"
    },
    {
      "key": "note",
      "label": "Reading note",
      "type": "long",
      "max": 1500,
      "required": false
    }
  ]
};
module.exports = { spec, Model: createModel('CommunityDiscussionCollections', spec) };
