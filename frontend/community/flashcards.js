(() => {
  const C = window.Community;
  const name = 'flashcards';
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
    editor.elements.question.value = row.question ?? '';
    editor.elements.answer.value = row.answer ?? '';
    editor.elements.subject.value = row.subject ?? '';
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
    const card = C.card(row.question, row.subject);
    const answer = C.element('p', row.answer);
    answer.hidden = true;
    card.append(C.button('Reveal answer', async () => { answer.hidden = !answer.hidden; }), answer);
    card.append(C.element('p', `Reviews: ${row.reviewCount} · Next: ${new Date(row.nextReviewAt).toLocaleString()}`));
    for (const rating of ['again', 'good', 'easy']) {
      card.append(C.button(rating, async () => {
        if (answer.hidden) throw new Error('Reveal the answer first');
        await change(row, 'review', { rating });
      }));
    }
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
    const params = new URLSearchParams({ page, due: String(filters.scope === 'filtered') });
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

    await C.request(editing ? `${name}/${editing}` : name, editing ? 'PUT' : 'POST', values);
    reset();
    C.notify('Saved');
    await refresh(1);
  });
  refresh().catch(error => C.notify(error.message, true));
})();
