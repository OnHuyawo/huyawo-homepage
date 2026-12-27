(() => {
  const key = 'huyawo-shansu-theme';
  const root = document.documentElement;
  const button = document.querySelector('.theme-toggle');
  if (!button) return;
  function apply(theme, persist) {
    root.dataset.theme = theme === 'light' ? 'light' : 'dark';
    const action = root.dataset.theme === 'dark' ? button.dataset.lightLabel : button.dataset.darkLabel;
    button.setAttribute('aria-label', action);
    button.title = action;
    const color = document.querySelector('meta[name="theme-color"]');
    if (color) color.content = root.dataset.theme === 'light' ? '#ffffff' : '#111316';
    if (persist) {
      try { localStorage.setItem(key, root.dataset.theme); } catch (_) {}
    }
  }
  apply(root.dataset.theme, false);
  button.hidden = false;
  button.addEventListener('click', () => apply(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      try { apply(localStorage.getItem(key), false); } catch (_) {}
    }
  });
})();
