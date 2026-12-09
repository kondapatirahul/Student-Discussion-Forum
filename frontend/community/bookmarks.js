const C = window.Community;
const refresh = C.paging(async page => {
  const rows = await C.request(`bookmarks?page=${page}`);
  C.list(rows, row => {
    const card = C.card(row.post?.title || 'Deleted discussion', row.note || 'No note');
    if (row.post) {
      card.append(C.link('Open discussion', `../discussion.html?id=${row.post._id}`));
      card.append(C.button('Edit note', () => {
        document.querySelector('[name=postId]').value = row.post._id;
        document.querySelector('[name=note]').value = row.note;
        document.querySelector('[name=note]').focus();
      }));
    }
    card.append(C.button('Remove', async () => {
      await C.request(`bookmarks/${row._id}`, 'DELETE');
      await refresh();
    }));
    return card;
  });
  return rows.length;
});
C.form('editor', async values => {
  await C.request(`bookmarks/${encodeURIComponent(values.postId)}`, 'PUT', { note: values.note });
  C.notify('Bookmark saved');
  document.querySelector('#editor').reset();
  await refresh(1);
});
const initial = new URLSearchParams(location.search).get('post');
if (initial) document.querySelector('[name=postId]').value = initial;
refresh().catch(e => C.notify(e.message, true));
