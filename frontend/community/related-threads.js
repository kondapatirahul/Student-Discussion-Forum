const C = window.Community;
let selected = '';
const refresh = C.paging(async page => {
  if (!selected) return 0;
  const data = await C.request(`related-threads/${encodeURIComponent(selected)}?page=${page}`);
  C.list(data.rows, row => {
    const card = C.card(row.title, row.matchingTerms.length ? `Shared terms: ${row.matchingTerms.join(', ')}` : `Same category: ${row.category}`);
    card.append(C.link('Open discussion', `../discussion.html?id=${row._id}`));
    return card;
  });
  C.notify(`Related to ${data.title} — among 500 recent category discussions`);
  return data.rows.length;
});
C.form('filters', async values => { selected = values.postId.trim(); await refresh(1); });
const initial = new URLSearchParams(location.search).get('post');
if (initial) { selected = initial; document.querySelector('[name=postId]').value = initial; refresh().catch(e => C.notify(e.message, true)); }
