(() => {
const C = window.Community;
const name = 'peer-help';
let mine = false;
function action(row, label, kind, extra = {}) {
  return C.button(label, async () => {
    await C.request(`${name}/${row._id}`, 'PATCH', { action: kind, ...extra });
    await refresh();
  });
}
function render(row) {
  const card = C.card(row.title, row.details);
  card.append(C.element('p', `${row.subject} · ${row.count} volunteers · ${row.resolved ? 'Resolved' : row.assigned ? 'Assigned' : 'Open'}`));
  if (!row.owned && !row.resolved && !row.assigned) card.append(action(row, row.volunteering ? 'Withdraw' : 'Volunteer', row.volunteering ? 'withdraw' : 'volunteer'));
  if (row.owned && !row.resolved) {
    if (!row.assigned) row.candidates.forEach((candidate, i) => card.append(action(row, `Accept volunteer ${i + 1}`, 'accept', { candidate })));
    card.append(action(row, 'Mark resolved', 'resolve'));
  }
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
