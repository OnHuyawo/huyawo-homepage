(() => {
  const html = document.documentElement;
  html.classList.add('js');
  try {
    const current = localStorage.getItem('hw-editorial-theme');
    const legacy = localStorage.getItem('huyawo-shansu-theme');
    if (current === 'light' || (current === null && legacy === 'light')) html.dataset.theme = 'light';
  } catch (_) {}
  const color = document.querySelector('meta[name="theme-color"]');
  if (color) color.content = html.dataset.theme === 'light' ? '#ffffff' : '#000000';
})();
