const C = window.Community;
let mine = false;
const refresh = C.paging(async page => {
  const rows = await C.request(`study-groups?page=${page}&mine=${mine}`);
  C.list(rows, row => {
    const card = C.card(row.name, row.description);
    card.append(C.element('p', `${row.memberCount}/50 members · ${row.closed ? 'Closed' : 'Open'}`, 'muted'));
    if (row.owned) {
      card.append(C.button(row.closed ? 'Reopen group' : 'Close group', async () => {
        await C.request(`study-groups/${row._id}`, 'PATCH', { closed: !row.closed });
        await refresh();
      }));
    } else if (row.joined || (!row.closed && row.memberCount < 50)) {
      card.append(C.button(row.joined ? 'Leave group' : 'Join group', async () => {
        await C.request(`study-groups/${row._id}/membership`, row.joined ? 'DELETE' : 'PUT');
        await refresh();
      }));
    }
    return card;
  });
  return rows.length;
});
document.querySelector('#mine').addEventListener('click', event => {
  mine = !mine;
  event.currentTarget.textContent = mine ? 'Browse open groups' : 'My groups';
  refresh(1).catch(e => C.notify(e.message, true));
});
C.form('editor', async values => {
  await C.request('study-groups', 'POST', values);
  C.notify('Study group created');
  document.querySelector('#editor').reset();
  await refresh(1);
});
refresh().catch(e => C.notify(e.message, true));
