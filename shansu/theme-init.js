(() => {
  const root = document.documentElement;
  try {
    if (localStorage.getItem('huyawo-shansu-theme') === 'light') root.dataset.theme = 'light';
  } catch (_) {}
  const color = document.querySelector('meta[name="theme-color"]');
  if (color) color.content = root.dataset.theme === 'light' ? '#ffffff' : '#111316';
})();
