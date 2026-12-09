(() => {
const C = window.Community;
const name = 'polls';
let mine = false;
function action(row, label, kind, extra = {}) {
  return C.button(label, async () => {
    await C.request(`${name}/${row._id}`, 'PATCH', { action: kind, ...extra });
    await refresh();
  });
}
function render(row) {
  const card = C.card(row.question, row.closed ? 'Voting closed' : 'Voting open');
  row.options.forEach((option, index) => {
    card.append(C.element('p', `${option} — ${row.counts[index]} votes${row.choice === index ? ' (your vote)' : ''}`));
    if (!row.closed && row.choice === null) card.append(action(row, 'Vote: ' + option, 'vote', { choice: index }));
  });
  if (row.owned && !row.closed) card.append(action(row, 'Close poll', 'close'));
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
