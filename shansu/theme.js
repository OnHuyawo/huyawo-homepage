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
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const headerOffset = () => {
      const header = document.querySelector('.site-header');
      return (header ? header.getBoundingClientRect().height : 0) + 5;
    };
    const destination = item => Math.max(0, Math.min(
      document.documentElement.scrollHeight - window.innerHeight,
      window.scrollY + item.section.getBoundingClientRect().top - headerOffset()
    ));
    function revealHorizontally(link) {
      const container = sectionNav.getBoundingClientRect();
      const item = link.getBoundingClientRect();
      const inset = 4;
      const delta = item.left < container.left + inset ? item.left - container.left - inset : item.right > container.right - inset ? item.right - container.right + inset : 0;
      if (Math.abs(delta) > 1) sectionNav.scrollBy({ left: delta, behavior: 'auto' });
    }
    function select(item) {
      for (const entry of items) {
        if (entry === item) entry.link.setAttribute('aria-current', 'location');
        else entry.link.removeAttribute('aria-current');
      }
      if (item) revealHorizontally(item.link);
    }
    function fromHash() {
      select(items.find(item => item.link.hash === location.hash) || items[0]);
    }
    for (const item of items) item.link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(item);
      if (location.hash !== item.link.hash) {
        history.pushState(null, '', item.link.hash);
        refreshLanguageLinks();
      }
      window.scrollTo({ top: destination(item), behavior: reduced() ? 'instant' : 'smooth' });
    });
    // Selection belongs to the URL and explicit user choice. Manual scrolling never resets it.
    window.addEventListener('hashchange', fromHash);
    window.addEventListener('popstate', fromHash);
    fromHash();
  }
})();
