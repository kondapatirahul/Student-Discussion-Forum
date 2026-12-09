document.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('id');
  const panel = document.getElementById('communityActions');
  if (!panel || !id || !/^[a-f0-9]{24}$/i.test(id)) return;
  for (const link of panel.querySelectorAll('[data-community]')) {
    link.href = `community/${link.dataset.community}.html?post=${encodeURIComponent(id)}`;
  }
  panel.hidden = false;
});
