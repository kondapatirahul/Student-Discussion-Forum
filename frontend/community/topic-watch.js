(() => {
  const spec = {
  "slug": "topic-watch",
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
  ],
  "itemLabel": "Search rule",
  "completeLabel": "Mark reviewed"
};
  spec.renderInsights = (output, data, C) => {
    output.append(C.element('p', `${data.matches.length} recent matches (up to 30)`), ...data.matches.map(post => { const line = C.element('p', post.category + ': '); line.append(C.link(post.title, '../discussion.html?id=' + encodeURIComponent(post._id))); return line; }));
  };
  window.WorkspaceEngine.mount(spec);
})();
