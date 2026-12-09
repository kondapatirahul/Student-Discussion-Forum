(() => {
  const C = window.Community;
  const name = 'assignment-tracker';
  const editor = document.querySelector('#editor');
  const cancel = document.querySelector('#cancel');
  const title = document.querySelector('#editor-title');
  let editing = null;
  let filters = { search: '', scope: 'all' };
  function localDate(value) {
    const date = new Date(value);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  function reset() {
    editing = null;
    editor.reset();
    cancel.hidden = true;
    title.textContent = 'New entry';
  }
  function edit(row) {
    editing = row._id;
    editor.elements.title.value = row.title ?? '';
    editor.elements.course.value = row.course ?? '';
    editor.elements.details.value = row.details ?? '';
    editor.elements.deadline.value = localDate(row.deadline);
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
    const card = C.card(row.title, row.details);
    const state = row.submittedAt ? 'Submitted' : new Date(row.deadline) < new Date() ? 'Overdue' : 'Pending';
    card.append(C.element('p', `${row.course} · ${state} · Due ${new Date(row.deadline).toLocaleString()}`));
    card.append(C.button(row.submittedAt ? 'Reopen' : 'Mark submitted', () => change(row, row.submittedAt ? 'reopen' : 'submit')));
    if (row.submittedAt) {
      const grade = C.element('input'); grade.type = 'number'; grade.min = 0; grade.max = 100; grade.step = 'any'; grade.setAttribute('aria-label', 'Grade percentage');
      grade.value = row.grade ?? '';
      card.append(grade, C.button('Save grade', async () => {
        if (!grade.value || !grade.checkValidity()) throw new Error('Enter a grade from 0 to 100');
        await change(row, 'grade', { grade: Number(grade.value) });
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
    const params = new URLSearchParams({ page, pending: String(filters.scope === 'filtered') });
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
    values.deadline = new Date(values.deadline).toISOString();
    await C.request(editing ? `${name}/${editing}` : name, editing ? 'PUT' : 'POST', values);
    reset();
    C.notify('Saved');
    await refresh(1);
  });
  refresh().catch(error => C.notify(error.message, true));
})();
