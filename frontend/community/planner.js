(() => {
const C = window.Community;
const name = 'planner';
let mine = false;
function action(row, label, kind, extra = {}) {
  return C.button(label, async () => {
    await C.request(`${name}/${row._id}`, 'PATCH', { action: kind, ...extra });
    await refresh();
  });
}
function render(row) {
  const card = C.card(row.title, row.notes);
  card.append(C.element('p', `${row.priority} priority · Due ${new Date(row.dueAt).toLocaleString()} · ${row.completedAt ? 'Completed' : row.overdue ? 'Overdue' : 'Pending'}`));
  card.append(action(row, row.completedAt ? 'Reopen' : 'Complete', row.completedAt ? 'reopen' : 'complete'));
  const date = C.element('input'); date.type = 'datetime-local'; date.setAttribute('aria-label', 'New due date');
  card.append(date, C.button('Reschedule', async () => {
    if (!date.value) throw new Error('Choose a new due date');
    await C.request(`${name}/${row._id}`, 'PATCH', { action: 'reschedule', dueAt: new Date(date.value).toISOString() });
    await refresh();
  }));
  return card;
}
const refresh = C.paging(async page => {
  const rows = await C.request(`${name}?page=${page}&mine=${mine}`);
  C.list(rows, row => {
    const card = render(row);
    if (row.owned) card.append(C.button('Delete', async () => {
      if (!window.confirm('Delete this item permanently?')) return;
      await C.request(`${name}/${row._id}`, 'DELETE');
      await refresh(1);
    }));
    return card;
  });
  return rows.length;
});
document.querySelector('#mine').addEventListener('click', event => {
  mine = !mine;
  event.currentTarget.textContent = mine ? 'Browse all' : 'My items';
  refresh(1).catch(e => C.notify(e.message, true));
});
document.querySelector('#mine').hidden = true;
C.form('editor', async values => {
  for (const field of ['startsAt', 'dueAt']) {
    if (values[field]) values[field] = new Date(values[field]).toISOString();
  }
  await C.request(name, 'POST', values);
  document.querySelector('#editor').reset();
  C.notify('Saved successfully');
  await refresh(1);
});
refresh().catch(e => C.notify(e.message, true));
})();
