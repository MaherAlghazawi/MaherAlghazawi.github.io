(function () {
  const language = document.documentElement.lang;
  const url = new URL(location.href);
  const legacyLanguage = url.searchParams.get('lang');

  if (legacyLanguage === 'ar' || legacyLanguage === 'en') {
    url.searchParams.delete('lang');
    if (legacyLanguage !== language) {
      url.pathname = legacyLanguage === 'ar' ? '/ar/' : '/';
      location.replace(url);
      return;
    }
    history.replaceState(history.state, '', url);
  }

  const languageLink = document.getElementById('language-link');
  function followFragment() {
    languageLink.hash = location.hash;
    if (!location.hash) return;

    // Reveal archived projects when following an existing deep link.
    const target = document.getElementById(location.hash.slice(1));
    let parent = target?.parentElement;
    let opened = false;
    while (parent) {
      if (parent.tagName === 'DETAILS' && !parent.open) {
        parent.open = true;
        opened = true;
      }
      parent = parent.parentElement;
    }
    if (opened) target.scrollIntoView();
  }
  followFragment();
  window.addEventListener('hashchange', followFragment);

  const dialog = document.getElementById('viewer');
  if (typeof dialog.showModal !== 'function') return;
  const enlarged = document.getElementById('viewer-img');

  document.querySelectorAll('.gallery a').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      enlarged.src = link.href;
      enlarged.alt = link.querySelector('img').alt;
      dialog.showModal();
    });
  });
  document.getElementById('close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
