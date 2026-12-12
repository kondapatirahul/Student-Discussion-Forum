document.addEventListener('DOMContentLoaded', () => {
  const button = document.getElementById('backToTop');
  if (!button) return;

  function updateVisibility() {
    button.classList.toggle('d-none', window.scrollY < 300);
  }

  window.addEventListener('scroll', updateVisibility, { passive: true });
  button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  updateVisibility();
});
