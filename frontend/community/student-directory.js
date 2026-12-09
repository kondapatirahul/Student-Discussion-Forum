const C = window.Community;
let search = '';
let selected = null;
const refresh = C.paging(async page => {
  const rows = await C.request(selected ? `student-directory/${selected}/posts?page=${page}` : `student-directory?${new URLSearchParams({search, page})}`);
  C.list(rows, row => {
    if (selected) {
      const card = C.card(row.title, row.category);
      card.append(C.link('Open discussion', `../discussion.html?id=${row._id}`));
      return card;
    }
    const card = C.card(row.name, `${row.posts} published discussions`);
    card.append(C.button('View discussions', async () => { selected = row._id; await refresh(1); }));
    return card;
  });
  C.notify(selected ? 'Published discussions — use Search to return to directory' : 'Student directory');
  return rows.length;
});
C.form('filters', async values => { selected = null; search = values.search.trim(); await refresh(1); });
refresh().catch(e => C.notify(e.message, true));
