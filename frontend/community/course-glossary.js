(() => {
  const spec = {
  "slug": "course-glossary",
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
  ],
  "itemLabel": "Term",
  "completeLabel": "Mark learned"
};
  spec.renderInsights = (output, data, C) => {
    output.append(...Object.entries(data.levels).map(([key, value]) => C.element('p', `${key}: ${value.learned}/${value.total} learned`)), C.element('p', 'Terms needing examples: ' + (data.missingExamples.join(', ') || 'None')));
  };
  window.WorkspaceEngine.mount(spec);
})();
