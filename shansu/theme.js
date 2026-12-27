(() => {
  'use strict';
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const picker = document.querySelector('details.language');
  const choices = [...(picker?.querySelectorAll('a[data-lang-choice]') || [])];
  const languagePaths = new Map(choices.map(link => [link, link.href]));
  const theme = document.querySelector('.theme-switch');

  function selectTheme(value) {
    root.dataset.theme = value;
    theme?.setAttribute('aria-pressed', String(value === 'light'));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', value === 'light' ? '#ffffff' : '#000000');
  }
  selectTheme(root.dataset.theme);
  theme?.addEventListener('click', () => {
    const value = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('hw-editorial-theme', value); localStorage.setItem('huyawo-shansu-theme', value); } catch (_) {}
    selectTheme(value);
  });
  window.addEventListener('storage', event => {
    if (event.key === 'hw-editorial-theme') selectTheme(event.newValue === 'light' ? 'light' : 'dark');
  });

  function saveLanguage(code) {
    try { localStorage.setItem('hw-language', code); } catch (_) {}
    if (location.protocol === 'https:') {
      try {
        document.cookie = 'hw-language=' + code + '; Max-Age=31536000; Path=/; SameSite=Lax; Secure';
      } catch (_) {} // A blocked preference must never interfere with navigation.
    }
  }
  function targetFor(link, { userSwitch = false } = {}) {
    const target = new URL(languagePaths.get(link));
    const query = new URLSearchParams(location.search);
    query.delete('lang');
    const currentLanguage = root.lang.toLowerCase().split('-')[0];
    const differentLanguage = currentLanguage !== link.dataset.langChoice;
    if (userSwitch && differentLanguage && document.querySelector('.home-feed #article-search')) {
      query.delete('search');
    }
    target.search = query.toString();
    target.hash = location.hash;
    return target;
  }
  let saved;
  try { saved = localStorage.getItem('hw-language'); } catch (_) {}
  if (document.body.hasAttribute('data-language-entry')) {
    const requested = choices.find(link => link.dataset.langChoice === params.get('lang'));
    const choice = requested || choices.find(link => link.dataset.langChoice === saved);
    if (choice && (choice.dataset.langChoice !== 'en' || requested)) {
      if (requested) saveLanguage(choice.dataset.langChoice);
      location.replace(targetFor(choice));
      return;
    }
  }
  // Prepare native link destinations before activation (touch, keyboard or new tab).
  function refreshLanguageLinks() {
    for (const link of choices) link.href = targetFor(link, { userSwitch: true });
  }
  refreshLanguageLinks();
  window.addEventListener('hashchange', refreshLanguageLinks);
  window.addEventListener('popstate', refreshLanguageLinks);
  for (const link of choices) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      saveLanguage(link.dataset.langChoice);
    });
  }
  document.addEventListener('click', event => {
    if (picker?.open && !picker.contains(event.target)) picker.open = false;
  });
  document.addEventListener('keydown', event => {
    if (picker?.open && event.key === 'Escape') {
      picker.open = false;
      picker.querySelector('summary').focus();
    }
  });


  const sectionNav = document.querySelector('.shansu-nav');
  if (sectionNav) {
    const links = [...sectionNav.querySelectorAll('a[href^="#"]')];
    const items = links.map(link => ({ link, section: document.getElementById(link.hash.slice(1)) })).filter(item => item.section);
    let pending = null, scheduled = false, expiry = null;
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const headerOffset = () => {
      const header = document.querySelector('.site-header');
      return (header ? header.getBoundingClientRect().height : 0) + 5;
    };
    const maximumScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const destination = item => Math.max(0, Math.min(maximumScroll(), window.scrollY + item.section.getBoundingClientRect().top - headerOffset()));
    function revealHorizontally(link) {
      const container = sectionNav.getBoundingClientRect();
      const item = link.getBoundingClientRect();
      const inset = 4;
      const delta = item.left < container.left + inset ? item.left - container.left - inset : item.right > container.right - inset ? item.right - container.right + inset : 0;
      if (Math.abs(delta) > 1) sectionNav.scrollBy({ left: delta, behavior: 'auto' });
    }
    function activate(item) {
      for (const entry of items) {
        if (entry === item) entry.link.setAttribute('aria-current', 'location');
        else entry.link.removeAttribute('aria-current');
      }
      if (item) revealHorizontally(item.link);
    }
    function fromScroll() {
      if (pending || !items.length) return;
      const threshold = headerOffset() + 95;
      let active = items[0];
      if (window.scrollY >= maximumScroll() - 3 && maximumScroll() > 0) active = items[items.length - 1];
      else for (const item of items) if (item.section.getBoundingClientRect().top <= threshold) active = item;
      activate(active);
    }
    function finish() {
      clearTimeout(expiry); expiry = null;
      const completed = pending; pending = null;
      if (completed && Math.abs(window.scrollY - destination(completed)) <= 5) activate(completed);
      else fromScroll();
    }
    function interrupt() {
      if (!pending) return;
      window.scrollTo({ top: window.scrollY, behavior: 'instant' });
      pending = null; clearTimeout(expiry); expiry = null;
      fromScroll();
    }
    function go(item, addHistory) {
      if (!item) return;
      clearTimeout(expiry);
      pending = item;
      activate(item);
      if (addHistory && location.hash !== item.link.hash) { history.pushState(null, '', item.link.hash); refreshLanguageLinks(); }
      const target = destination(item);
      if (Math.abs(window.scrollY - target) <= 3) { finish(); return; }
      window.scrollTo({ top: target, behavior: reduced() ? 'instant' : 'smooth' });
      if (reduced()) { finish(); return; }
      expiry = setTimeout(finish, 2200);
    }
    for (const item of items) item.link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      go(item, true);
    });
    function fromHash() {
      const selected = items.find(item => item.link.hash === location.hash);
      if (selected) { if (pending !== selected) go(selected, false); }
      else { interrupt(); fromScroll(); }
    }
    window.addEventListener('hashchange', fromHash);
    window.addEventListener('popstate', fromHash);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchstart', event => { if (!sectionNav.contains(event.target)) interrupt(); }, { passive: true });
    window.addEventListener('pointerdown', event => { if (!sectionNav.contains(event.target)) interrupt(); }, { passive: true });
    window.addEventListener('keydown', event => {
      if (['PageDown','PageUp','ArrowDown','ArrowUp','Home','End',' '].includes(event.key) && !sectionNav.contains(event.target)) interrupt();
    });
    window.addEventListener('scroll', () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        if (pending) { if (Math.abs(window.scrollY - destination(pending)) <= 5) finish(); }
        else fromScroll();
      });
    }, { passive: true });
    window.addEventListener('scrollend', () => {
      if (pending && Math.abs(window.scrollY - destination(pending)) <= 5) finish();
    }, { passive: true });
    const initial = items.find(item => item.link.hash === location.hash);
    if (initial) activate(initial);
    else fromScroll();
  }
})();
