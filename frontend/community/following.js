const C = window.Community;
let mode = 'feed';
const refresh = C.paging(async page => {
  const rows = await C.request(`following${mode === 'feed' ? '/feed' : ''}?page=${page}`);
  C.list(rows, row => {
    if (mode === 'feed') {
      const card = C.card(row.title, `${row.category} · ${row.author?.name || 'Former member'}`);
      card.append(C.link('Read discussion', `../discussion.html?id=${row._id}`));
      return card;
    }
    const card = C.card(row.author?.name || 'Former member', 'Followed author');
    card.append(C.button('Unfollow', async () => {
      await C.request(`following/${row._id}`, 'DELETE');
      await refresh();
    }));
    return card;
  });
  return rows.length;
});
for (const name of ['feed', 'authors']) {
  document.querySelector(`#${name}`).addEventListener('click', () => {
    mode = name;
    refresh(1).catch(e => C.notify(e.message, true));
  });
}
C.form('editor', async values => {
  await C.request(`following/post/${encodeURIComponent(values.postId)}`, 'PUT');
  C.notify('Author followed');
  mode = 'authors';
  await refresh(1);
});
const initial = new URLSearchParams(location.search).get('post');
if (initial) document.querySelector('[name=postId]').value = initial;
refresh().catch(e => C.notify(e.message, true));
