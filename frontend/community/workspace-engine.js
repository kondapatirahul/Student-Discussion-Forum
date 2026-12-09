(() => {
  const C = window.Community;
  const byId = id => document.getElementById(id);
  function mount(spec) {
    let selected = null;
    let editingItem = null;
    let filters = { search: '', archived: false };
    let generation = 0;
    const root = spec.slug;
    const request = (suffix = '', method = 'GET', body) => C.request(root + suffix, method, body);
    const fieldForm = (form, fields) => {
      for (const field of fields) {
        const label = C.element('label', field.label);
        const input = document.createElement(field.type === 'choice' ? 'select' : field.type === 'long' ? 'textarea' : 'input');
        input.name = field.key;
        input.required = field.required !== false;
        if (field.type === 'choice') {
          for (const value of field.options) {
            const option = C.element('option', value);
            option.value = value;
            input.append(option);
          }
        } else if (field.type === 'number') {
          input.type = 'number';
          input.min = field.min;
          input.max = field.max;
          input.step = '1';
        } else if (field.type === 'post') {
          input.pattern = '[a-fA-F0-9]{24}';
          input.placeholder = 'Discussion ID from its URL';
          input.maxLength = 24;
        } else input.maxLength = field.max || 500;
        label.append(input);
        form.append(label);
      }
      const submit = C.element('button', 'Save');
      submit.type = 'submit';
      form.append(submit);
    };
    const createForm = byId('create-form');
    const editForm = byId('edit-form');
    const itemForm = byId('item-form');
    fieldForm(createForm, spec.fields);
    fieldForm(editForm, spec.fields);
    fieldForm(itemForm, spec.items);
    function fill(form, fields, data) {
      for (const field of fields) form.elements.namedItem(field.key).value = data[field.key] ?? '';
    }
    function showFields(node, fields, data) {
      for (const field of fields) {
        if (field.type === 'post') {
          const line = C.element('p', field.label + ': ');
          line.append(C.link('Open discussion', '../discussion.html?id=' + encodeURIComponent(data[field.key])));
          node.append(line);
        } else node.append(C.element('p', `${field.label}: ${data[field.key] ?? ''}`));
      }
    }
    function clearSelection() {
      generation++;
      selected = null;
      editingItem = null;
      byId('detail').hidden = true;
    }
    async function load(page) {
      const params = new URLSearchParams({ page, ...filters });
      const rows = await request('?' + params);
      C.list(rows, row => {
        const node = C.card(row.title, `${row.doneCount} / ${row.itemCount} ${spec.itemLabel.toLowerCase()} completed`);
        showFields(node, spec.fields.slice(1), row);
        node.append(C.button('Open', () => open(row._id)));
        return node;
      });
      return rows.length;
    }
    const refresh = C.paging(load);
    function cancelItem() {
      editingItem = null;
      itemForm.reset();
      byId('item-heading').textContent = 'Add ' + spec.itemLabel;
      byId('cancel-item').hidden = true;
    }
    async function open(id) {
      const ticket = ++generation;
      const record = await request('/' + id);
      if (ticket !== generation) return;
      selected = record;
      cancelItem();
      byId('detail').hidden = false;
      byId('detail-heading').textContent = record.title;
      byId('edit-panel').hidden = record.archived;
      byId('item-panel').hidden = record.archived;
      byId('archive').textContent = record.archived ? 'Restore' : 'Archive';
      byId('remove').hidden = !record.archived;
      byId('insights').replaceChildren();
      fill(editForm, spec.fields, record);
      const items = byId('items');
      items.replaceChildren();
      if (!record.items.length) items.append(C.element('p', 'No items yet.'));
      for (const item of record.items) {
        const node = C.card(item[spec.items[0].key], item.done ? 'Completed' : 'Pending');
        showFields(node, spec.items.slice(1), item);
        if (!record.archived) {
          node.append(C.button(item.done ? 'Mark pending' : spec.completeLabel, () => change('/items/' + item._id, 'PATCH', { done: !item.done })));
          node.append(C.button('Edit', () => {
            editingItem = item._id;
            fill(itemForm, spec.items, item);
            byId('item-heading').textContent = 'Edit ' + spec.itemLabel;
            byId('cancel-item').hidden = false;
            itemForm.querySelector('input, textarea, select').focus();
          }));
          node.append(C.button('Remove', async () => {
            if (confirm('Remove this item?')) await change('/items/' + item._id, 'DELETE');
          }));
        }
        items.append(node);
      }
    }
    async function change(suffix, method, values = {}) {
      if (!selected) return;
      const id = selected._id;
      await request('/' + id + suffix, method, { ...values, revision: selected.revision });
      if (selected?._id === id) await open(id);
      await refresh();
      C.notify('Changes saved');
    }
    function click(id, callback) {
      const button = byId(id);
      button.addEventListener('click', async () => {
        button.disabled = true;
        try { await callback(); } catch (error) { C.notify(error.message, true); }
        finally { button.disabled = false; }
      });
    }
    C.form('create-form', async values => {
      const record = await request('', 'POST', values);
      createForm.reset();
      filters = { search: '', archived: false };
      byId('filters').reset();
      await refresh(1);
      await open(record._id);
      C.notify('Workspace created');
    });
    C.form('edit-form', values => change('', 'PUT', values));
    C.form('item-form', values => change(editingItem ? '/items/' + editingItem : '/items', editingItem ? 'PUT' : 'POST', values));
    C.form('filters', async values => {
      filters = { search: values.search, archived: values.archived === 'true' };
      clearSelection();
      await refresh(1);
    });
    click('cancel-item', cancelItem);
    click('close-detail', clearSelection);
    click('reload-detail', () => selected && open(selected._id));
    click('archive', () => selected && change('/archive', 'PATCH', { archived: !selected.archived }));
    click('remove', async () => {
      if (!selected || !confirm('Permanently delete this workspace and its items?')) return;
      await request('/' + selected._id, 'DELETE', { revision: selected.revision });
      clearSelection();
      await refresh(1);
      C.notify('Workspace deleted');
    });
    click('show-insights', async () => {
      if (!selected) return;
      const id = selected._id;
      const data = await request('/' + id + '/insights');
      if (selected?._id !== id) return;
      const output = byId('insights');
      output.replaceChildren();
      spec.renderInsights(output, data, C);
    });
    refresh(1).catch(error => C.notify(error.message, true));
  }
  window.WorkspaceEngine = { mount };
})();
