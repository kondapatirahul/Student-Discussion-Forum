(() => {
  const C = window.Community;
  function csvCell(value) {
    let text = String(value ?? '');
    if (/^[\s]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }
  function download(endpoint, rows) {
    const columns = [...new Set(rows.flatMap(row => Object.keys(row.metrics)))];
    const lines = [['Label', ...columns], ...rows.map(row => [row.label, ...columns.map(key => row.metrics[key])])];
    const blob = new Blob([lines.map(line => line.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = endpoint + '.csv';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function render(row) {
    const card = C.card(row.label, '');
    const metrics = C.element('dl');
    for (const [key, value] of Object.entries(row.metrics)) {
      metrics.append(C.element('dt', key), C.element('dd', String(value)));
    }
    card.append(metrics);
    if (row.postId) card.append(C.link('Open discussion', '../discussion.html?id=' + encodeURIComponent(row.postId)));
    return card;
  }
  function start(endpoint) {
    const exportButton = document.querySelector('#export');
    let rows = [];
    let generation = 0;
    async function refresh(days) {
      const current = ++generation;
      exportButton.disabled = true;
      C.notify('Loading report…');
      try {
        const data = await C.request(endpoint + '?' + new URLSearchParams({ days }));
        if (current !== generation) return;
        rows = data;
        C.list(rows, render);
        exportButton.disabled = !rows.length;
        C.notify(`${rows.length} report entries`);
      } catch (error) {
        if (current !== generation) return;
        rows = [];
        C.list(rows, render);
        C.notify(error.message, true);
      }
    }
    C.form('filters', values => refresh(values.days));
    exportButton.addEventListener('click', () => download(endpoint, rows));
    refresh(document.querySelector('#filters').elements.days.value);
  }
  window.InsightView = { start };
})();
