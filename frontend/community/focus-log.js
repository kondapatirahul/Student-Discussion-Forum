(() => {
  const C = window.Community;
  const name = 'focus-log';
  const editor = document.querySelector('#editor');
  const cancel = document.querySelector('#cancel');
  const title = document.querySelector('#editor-title');
  let editing = null;
  let filters = { search: '', scope: 'all' };
  function reset() {
    editing = null;
    editor.reset();
    cancel.hidden = true;
    title.textContent = 'New entry';
  }
  function edit(row) {
    editing = row._id;
    editor.elements.subject.value = row.subject ?? '';
    editor.elements.minutes.value = row.minutes ?? '';
    editor.elements.reflection.value = row.reflection ?? '';
    title.textContent = 'Edit entry';
    cancel.hidden = false;
    editor.querySelector('input, textarea').focus();
    editor.scrollIntoView({ block: 'start' });
  }
  async function change(row, action, extra = {}) {
    await C.request(`${name}/${row._id}`, 'PATCH', { action, ...extra });
    C.notify('Updated');
    await refresh();
  }
  function render(row) {
    const card = C.card(row.subject, row.reflection);
    card.append(C.element('p', `${row.minutes} minutes · ${new Date(row.sessionDate).toLocaleDateString()}`));
    card.append(C.button(row.productive ? 'Unmark productive' : 'Mark productive', () => change(row, 'productive', { value: !row.productive })));
    card.append(C.button('Edit', async () => edit(row)));
    card.append(C.button('Delete', async () => {
      if (!window.confirm('Delete this entry?')) return;
      await C.request(`${name}/${row._id}`, 'DELETE');
      if (editing === row._id) reset();
      C.notify('Deleted');
      await refresh(1);
    }));
    return card;
  }
  const refresh = C.paging(async page => {
    const params = new URLSearchParams({ page, productive: String(filters.scope === 'filtered') });
    if (filters.search.trim()) params.set('search', filters.search.trim());
    const rows = await C.request(`${name}?${params}`);
    C.list(rows, render);
    const summary = await C.request(name + '/summary');
    document.querySelector('#summary').textContent = `Last 7 days: ${summary.sessions} sessions · ${summary.minutes} minutes · ${summary.productiveMinutes} productive minutes`;
    return rows.length;
  });
  cancel.addEventListener('click', reset);
  C.form('filters', async values => {
    filters = values;
    await refresh(1);
  });
  C.form('editor', async values => {
    values.minutes = Number(values.minutes);
    await C.request(editing ? `${name}/${editing}` : name, editing ? 'PUT' : 'POST', values);
    reset();
    C.notify('Saved');
    await refresh(1);
  });
  refresh().catch(error => C.notify(error.message, true));
})();
