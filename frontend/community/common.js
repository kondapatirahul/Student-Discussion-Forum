(() => {
  const base = window.APP_CONFIG.API_BASE_URL + '/community/';
  const session = window.CampusTalkSession;
  const status = document.querySelector('#status');
  function notify(message, error = false) {
    status.textContent = message;
    status.className = `notice ${error ? 'error' : ''}`;
  }
  async function request(path, method = 'GET', body) {
    const token = session.getToken();
    if (!token) {
      window.location.assign('../login.html');
      throw new Error('Please sign in');
    }
    const response = await fetch(base + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Request failed');
    return result.data;
  }
  function element(tag, content, className) {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    if (className) node.className = className;
    return node;
  }
  function button(label, action) {
    const node = element('button', label, 'secondary');
    node.type = 'button';
    node.addEventListener('click', async () => {
      node.disabled = true;
      try { await action(); } catch (error) { notify(error.message, true); }
      finally { node.disabled = false; }
    });
    return node;
  }
  function form(id, handler) {
    const node = document.getElementById(id);
    node.addEventListener('submit', async event => {
      event.preventDefault();
      const submit = node.querySelector('[type=submit]');
      submit.disabled = true;
      try { await handler(Object.fromEntries(new FormData(node))); }
      catch (error) { notify(error.message, true); }
      finally { submit.disabled = false; }
    });
  }
  function list(items, render) {
    const root = document.querySelector('#results');
    root.replaceChildren();
    if (!items.length) root.append(element('p', 'Nothing here yet.', 'muted'));
    items.forEach(item => root.append(render(item)));
  }
  function card(title, description) {
    const node = element('article', undefined, 'entry');
    node.append(element('h3', title), element('p', description));
    return node;
  }
  function link(label, href) {
    const node = element('a', label);
    node.href = href;
    return node;
  }
  function paging(load) {
    let current = 1;
    const previous = document.querySelector('#previous');
    const next = document.querySelector('#next');
    async function refresh(target = current) {
      const count = await load(target);
      current = target;
      previous.disabled = current === 1;
      next.disabled = count < 20 || current >= 1000;
      document.querySelector('#page').textContent = `Page ${current}`;
    }
    previous.addEventListener('click', () => refresh(current - 1).catch(e => notify(e.message, true)));
    next.addEventListener('click', () => refresh(current + 1).catch(e => notify(e.message, true)));
    return refresh;
  }
  window.Community = { request, notify, element, button, form, list, card, link, paging };
})();
