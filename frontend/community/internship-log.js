(() => {
  const C = window.Community;
  const name = 'internship-log';
  const transitions = {"saved": ["applied"], "applied": ["interview", "rejected", "withdrawn"], "interview": ["offer", "rejected", "withdrawn"], "offer": ["accepted", "withdrawn"], "accepted": [], "rejected": ["saved"], "withdrawn": ["saved"]};
  const fields = ["company", "role", "contact", "notes", "appliedDate"];
  const dates = ["appliedDate"];
  const editor = document.querySelector('#editor');
  const cancel = document.querySelector('#cancel');
  const heading = document.querySelector('#editor-title');
  let editing = null;
  let filters = {};
  function formatDate(value) {
    return value ? String(value).slice(0, 10) : 'Not set';
  }
  function reset() {
    editing = null;
    editor.reset();
    heading.textContent = 'New entry';
    cancel.hidden = true;
  }
  function edit(row) {
    editing = row;
    for (const field of fields) {
      editor.elements[field].value = dates.includes(field) ? formatDate(row[field]) : row[field] ?? '';
    }
    heading.textContent = 'Edit entry';
    cancel.hidden = false;
    editor.scrollIntoView({ block: 'start' });
    editor.elements[fields[0]].focus();
  }
  function detail(card, label, value) {
    const line = C.element('p');
    line.append(C.element('strong', label + ': '), document.createTextNode(String(value ?? '')));
    card.append(line);
  }
  async function summary() {
    const data = await C.request(name + '/summary');
    document.querySelector('#summary').textContent = `Total: ${data.total} · ` + Object.entries(data.statuses).map(([key, count]) => `${key}: ${count}`).join(' · ');
  }
  async function change(row, status) {
    await C.request(`${name}/${row._id}`, 'PATCH', { status, revision: row.revision });
    if (editing?._id === row._id) reset();
    C.notify('Status updated');
    await refresh();
  }
  function render(row) {
    const card = C.card(row[fields[0]], `Status: ${row.status}`);
    detail(card, "Company", row.company);
    detail(card, "Role", row.role);
    detail(card, "Contact or reference", row.contact);
    detail(card, "Application notes", row.notes);
    detail(card, "Application date", formatDate(row.appliedDate));
    const history = C.element('details');
    history.append(C.element('summary', 'Status history'));
    const entries = C.element('ol');
    for (const event of [...(row.history || [])].reverse()) {
      entries.append(C.element('li', `${event.from} → ${event.to} · ${new Date(event.at).toLocaleString()}`));
    }
    if (!entries.children.length) history.append(C.element('p', 'No status changes yet.'));
    else history.append(entries);
    card.append(history);
    for (const status of transitions[row.status] || []) {
      card.append(C.button(`Move to ${status}`, () => change(row, status)));
    }
    card.append(C.button('Edit', async () => edit(row)));
    card.append(C.button('Delete', async () => {
      if (!window.confirm('Delete this entry permanently?')) return;
      await C.request(`${name}/${row._id}`, 'DELETE', { revision: row.revision });
      if (editing?._id === row._id) reset();
      C.notify('Deleted');
      await refresh(1);
    }));
    return card;
  }
  const refresh = C.paging(async page => {
    const params = new URLSearchParams({ page });
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.status) params.set('status', filters.status);
    const rows = await C.request(`${name}?${params}`);
    C.list(rows, render);
    await summary();
    return rows.length;
  });
  cancel.addEventListener('click', reset);
  C.form('filters', async values => {
    filters = values;
    await refresh(1);
  });
  C.form('editor', async values => {
    if (editing) values.revision = editing.revision;
    await C.request(editing ? `${name}/${editing._id}` : name, editing ? 'PUT' : 'POST', values);
    reset();
    C.notify('Saved');
    await refresh(1);
  });
  refresh().catch(error => C.notify(error.message, true));
})();
