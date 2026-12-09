const C = window.Community;
let phrase = '';
const refresh = C.paging(async page => {
  if (!phrase) return 0;
  const rows = await C.request(`reply-search?${new URLSearchParams({ search: phrase, page })}`);
  C.list(rows, row => {
    const card = C.card(row.title, row.content);
    card.append(C.element('p', `${row.authorName || 'Former student'} · ${new Date(row.createdAt).toLocaleDateString()}`, 'muted'));
    card.append(C.link('Open thread', `../discussion.html?id=${row.post}`));
    return card;
  });
  C.notify(`${rows.length} matching replies on this page`);
  return rows.length;
});
C.form('filters', async values => { phrase = values.search.trim(); await refresh(1); });
