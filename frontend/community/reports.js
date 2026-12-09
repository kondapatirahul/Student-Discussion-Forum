const C = window.Community;
let queue = false;
const isAdmin = window.CampusTalkSession.getUser()?.role === 'admin';
const refresh = C.paging(async page => {
  const rows = await C.request(`reports?page=${page}&queue=${queue}`);
  C.list(rows, row => {
    const card = C.card(row.post?.title || 'Deleted discussion', `${row.reason} · ${row.status}\n${row.detail}`);
    if (row.post) card.append(C.link('Read discussion', `../discussion.html?id=${row.post._id}`));
    if (queue && isAdmin && row.status === 'pending') {
      for (const status of ['reviewed', 'dismissed']) {
        card.append(C.button(status === 'reviewed' ? 'Mark reviewed' : 'Dismiss', async () => {
          await C.request(`reports/${row._id}`, 'PATCH', { status });
          await refresh();
        }));
      }
    }
    return card;
  });
  return rows.length;
});
const toggle = document.querySelector('#queue');
toggle.hidden = !isAdmin;
toggle.addEventListener('click', () => {
  queue = !queue;
  toggle.textContent = queue ? 'My reports' : 'Moderation queue';
  refresh(1).catch(e => C.notify(e.message, true));
});
C.form('editor', async values => {
  await C.request('reports', 'POST', values);
  C.notify('Report submitted for review');
  document.querySelector('#editor').reset();
  queue = false;
  toggle.textContent = 'Moderation queue';
  await refresh(1);
});
const initial = new URLSearchParams(location.search).get('post');
if (initial) document.querySelector('[name=postId]').value = initial;
refresh().catch(e => C.notify(e.message, true));
