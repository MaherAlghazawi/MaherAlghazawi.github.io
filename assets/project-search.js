(() => {
  const language = document.documentElement.lang;
  const local = (en, ar) => language === 'ar' ? ar : en;
  const languageLink = document.getElementById('language-link');
  // Search in either language, normalizing common Arabic spelling variations.
  const search = document.getElementById('project-search');
  if (search) {
    const clear = document.getElementById('clear-search');
    const count = document.getElementById('result-count');
    const groups = [...document.querySelectorAll('.catalog-group')];
    const normalize = value => value.toLowerCase().normalize('NFKD')
      .replace(/[\u0300-\u036f\u0640\u064B-\u065F\u0670]/g, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[\s.,،؛·\-_/]+/g, ' ').trim()
      .replace(/\bartificial intelligence\b/g, 'ai');
    // The alternate title and summary are included even when the visible copy changes.
    const entries = [...document.querySelectorAll('.catalog-card')].map(card => ({
      card, text: normalize(card.textContent + ' ' + card.dataset.keywords)
    }));
    function filterProjects() {
      const terms = normalize(search.value).split(' ').filter(Boolean);
      let visible = 0;
      for (const {card, text} of entries) {
        card.hidden = !terms.every(term => {
          if (term === 'ai') return /\bai\b/.test(text);
          if (text.includes(term)) return true;
          return term.startsWith('ال') && term.length >= 5 && text.includes(term.slice(2));
        });
        if (!card.hidden) visible++;
      }
      for (const group of groups) group.hidden = !group.querySelector('.catalog-card:not([hidden])');
      clear.hidden = !search.value;
      count.textContent = !terms.length ? '' : visible
        ? local('Matching projects: ', 'عدد المشاريع المطابقة ') + visible
        : local('No matches. Try a different tool or clear the search.', 'لا نتائج مطابقة. جرّب تقنية أخرى أو امسح البحث.');
    }
    // Keep searches in the fragment so reload, history and language changes
    // restore them without sending the search text to the server.
    function restoreSearch() {
      const params = new URLSearchParams(location.hash.slice(1));
      search.value = (params.get('q') || '').slice(0, search.maxLength);
      filterProjects();
    }
    function updateSearch() {
      filterProjects();
      const next = new URL(location.href);
      next.hash = search.value ? new URLSearchParams({q: search.value}).toString() : '';
      languageLink.hash = next.hash;
      // A browser can limit rapid history updates during extended typing.
      if (next.href !== location.href) {
        try { history.replaceState(history.state, '', next); } catch {}
      }
    }
    function clearSearch() {
      search.value = '';
      updateSearch();
      search.focus();
    }
    search.closest('.project-search').hidden = false;
    restoreSearch();
    search.addEventListener('input', updateSearch);
    search.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Enter' && search.value.trim()) {
        event.preventDefault();
        document.querySelector('.catalog-card:not([hidden]) a')?.focus();
      } else if (event.key === 'Escape' && search.value) {
        event.preventDefault();
        clearSearch();
      }
    });
    clear.addEventListener('click', clearSearch);
    window.addEventListener('pageshow', restoreSearch);
    window.addEventListener('hashchange', restoreSearch);
    document.querySelector('.categories').addEventListener('click', event => {
      if (event.target.closest('a') && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
        // Reveal the destination before the browser scrolls to the anchor.
        search.value = '';
        filterProjects();
      }
    });
  }
})();
