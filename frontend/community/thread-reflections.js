const C = window.Community;
const endpoint = 'thread-reflections';
const editor = document.querySelector('#editor');
const filters = document.querySelector('#filters');
const cancel = document.querySelector('#cancel');
let editing = null;

function resetEditor() {
  editing = null;
  editor.reset();
  editor.elements.targetId.disabled = false;
  cancel.hidden = true;
}

const refresh = C.paging(async page => {
  const query = new URLSearchParams({ page, status: filters.elements.status.value });
  const rows = await C.request(`${endpoint}?${query}`);
  C.list(rows, row => {
    const value = row.reflection;
    const card = C.card(row.post?.title || 'Deleted discussion', value);
    card.append(C.element('p', row.completed ? 'Completed' : 'Open', 'muted'));
    
    if (row.post) card.append(C.link('Open discussion', '../discussion.html?id=' + encodeURIComponent(row.post._id)));
    card.append(C.button('Edit', () => {
      editing = row._id;
      editor.elements.targetId.value = row.post?._id || '';
      editor.elements.targetId.disabled = true;
      editor.elements.reflection.value = value;
      cancel.hidden = false;
      editor.elements.reflection.focus();
    }));
    card.append(C.button(row.completed ? 'Reopen' : 'Complete', async () => {
      await C.request(`${endpoint}/${row._id}`, 'PATCH', { completed: !row.completed });
      await refresh();
    }));
    card.append(C.button('Remove', async () => {
      if (!window.confirm('Remove this private record?')) return;
      await C.request(`${endpoint}/${row._id}`, 'DELETE');
      if (editing === row._id) resetEditor();
      await refresh(1);
    }));
    return card;
  });
  return rows.length;
});

cancel.addEventListener('click', resetEditor);
C.form('editor', async values => {
  const body = { reflection: values.reflection };
  if (editing) await C.request(`${endpoint}/${editing}`, 'PATCH', body);
  else await C.request(endpoint, 'PUT', { ...body, targetId: values.targetId });
  resetEditor();
  C.notify('Saved successfully');
  await refresh(1);
});
C.form('filters', () => refresh(1));
const initial = new URLSearchParams(location.search).get('post');
if (initial) editor.elements.targetId.value = initial;
refresh(1).catch(error => C.notify(error.message, true));
