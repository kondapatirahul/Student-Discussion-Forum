(() => {
  function start(endpoint) {
    const ui = window.Community;
    const filters = document.querySelector('#filters');
    let applied = new URLSearchParams(new FormData(filters));
    const refresh = ui.paging(async page => {
      const query = new URLSearchParams(applied);
      query.set('page', String(page));
      const rows = await ui.request(`${endpoint}?${query}`);
      ui.list(rows, row => {
        const card = ui.card(row.title, row.detail);
        card.append(ui.element('p', `${row.category} · ${new Date(row.createdAt).toLocaleDateString()}`, 'muted'));
        card.append(ui.link('Open discussion', `../discussion.html?id=${encodeURIComponent(row._id)}`));
        return card;
      });
      ui.notify(`${rows.length} discussions on this page`);
      return rows.length;
    });
    ui.form('filters', async () => {
      applied = new URLSearchParams(new FormData(filters));
      await refresh(1);
    });
    refresh().catch(error => ui.notify(error.message, true));
  }
  window.DiscussionDiscovery = { start };
})();
