(() => {
  const spec = {
  "slug": "discussion-collections",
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
  ],
  "itemLabel": "Discussion",
  "completeLabel": "Mark read"
};
  spec.renderInsights = (output, data, C) => {
    output.append(C.element('p', `Unread: ${data.unread} | Unavailable discussions: ${data.unavailable}`), ...Object.entries(data.categories).map(([key, value]) => C.element('p', `${key}: ${value}`)));
  };
  window.WorkspaceEngine.mount(spec);
})();
