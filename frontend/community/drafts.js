const C = window.Community;
let editing = null;
const editor = document.querySelector('#editor');
function clearEditor() {
  editing = null;
  editor.reset();
  document.querySelector('#editing').textContent = 'New draft';
}
const refresh = C.paging(async page => {
  const rows = await C.request(`drafts?page=${page}`);
  C.list(rows, row => {
    const card = C.card(row.title || 'Untitled draft', row.content.slice(0, 300));
    card.append(C.element('p', row.category, 'muted'));
    card.append(C.button('Edit', () => {
      editing = row;
      for (const field of ['title', 'content', 'category']) editor.elements[field].value = row[field];
      document.querySelector('#editing').textContent = 'Editing saved draft';
      editor.elements.title.focus();
    }));
    card.append(C.button('Open post editor', () => {
      sessionStorage.setItem('campustalk_publish_draft', JSON.stringify({ title: row.title, content: row.content, category: row.category }));
      location.assign('../create-post.html');
    }));
    card.append(C.button('Delete', async () => {
      if (!confirm('Delete this draft?')) return;
      await C.request(`drafts/${row._id}`, 'DELETE');
      if (editing?._id === row._id) clearEditor();
      await refresh();
    }));
    return card;
  });
  return rows.length;
});
C.form('editor', async values => {
  if (editing) await C.request(`drafts/${editing._id}`, 'PATCH', { ...values, revision: editing.revision });
  else await C.request('drafts', 'POST', values);
  clearEditor();
  C.notify('Draft saved');
  await refresh(1);
});
document.querySelector('#cancel').addEventListener('click', clearEditor);
refresh().catch(e => C.notify(e.message, true));
