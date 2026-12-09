(() => {
  const C = window.Community;
  const name = 'reading-list';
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
    editor.elements.title.value = row.title ?? '';
    editor.elements.author.value = row.author ?? '';
    editor.elements.totalPages.value = row.totalPages ?? '';
    editor.elements.takeaways.value = row.takeaways ?? '';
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
    const card = C.card(row.title, `${row.author}\n${row.takeaways}`);
    card.append(C.element('p', `${row.pagesRead} of ${row.totalPages} pages · ${Math.round(row.pagesRead / row.totalPages * 100)}%`));
    const progress = C.element('progress'); progress.max = row.totalPages; progress.value = row.pagesRead;
    const pages = C.element('input'); pages.type = 'number'; pages.min = 0; pages.max = row.totalPages; pages.value = row.pagesRead; pages.setAttribute('aria-label', 'Pages read');
    card.append(progress, pages, C.button('Save progress', async () => {
      if (!pages.value || !pages.checkValidity()) throw new Error('Enter a valid page count');
      await change(row, 'progress', { pagesRead: Number(pages.value) });
    }));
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
    const params = new URLSearchParams({ page, unfinished: String(filters.scope === 'filtered') });
    if (filters.search.trim()) params.set('search', filters.search.trim());
    const rows = await C.request(`${name}?${params}`);
    C.list(rows, render);
    return rows.length;
  });
  cancel.addEventListener('click', reset);
  C.form('filters', async values => {
    filters = values;
    await refresh(1);
  });
  C.form('editor', async values => {
    values.totalPages = Number(values.totalPages);
    await C.request(editing ? `${name}/${editing}` : name, editing ? 'PUT' : 'POST', values);
    reset();
    C.notify('Saved');
    await refresh(1);
  });
  refresh().catch(error => C.notify(error.message, true));
})();
