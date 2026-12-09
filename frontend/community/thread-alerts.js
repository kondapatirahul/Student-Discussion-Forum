const C = window.Community;
const refresh = C.paging(async page => {
  const rows = await C.request(`thread-alerts?page=${page}`);
  C.list(rows, row => {
    const card = C.card(row.post?.title || 'Deleted discussion', `${row.unread} new replies`);
    if (row.post) card.append(C.link('Open discussion', `../discussion.html?id=${row.post._id}`));
    card.append(C.button('Mark read', async () => { await C.request(`thread-alerts/${row._id}`, 'PATCH'); await refresh(); }));
    card.append(C.button('Unsubscribe', async () => { await C.request(`thread-alerts/${row._id}`, 'DELETE'); await refresh(); }));
    return card;
  });
  return rows.length;
});
C.form('filters', async values => { await C.request(`thread-alerts/${encodeURIComponent(values.postId)}`, 'PUT'); C.notify('Subscribed'); await refresh(1); });
const initial = new URLSearchParams(location.search).get('post');
if (initial) document.querySelector('[name=postId]').value = initial;
refresh().catch(e => C.notify(e.message, true));
