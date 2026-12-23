(function () {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const lightPreference = window.matchMedia('(prefers-color-scheme: light)');
  let hasThemeOverride = false;
  try {
    const saved = localStorage.getItem('portfolio-theme');
    hasThemeOverride = saved === 'dark' || saved === 'light';
  } catch {}

  function applyTheme(theme) {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0b2435' : '#fbfeff';
    toggle.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  applyTheme(root.dataset.theme);
  toggle.hidden = false;
  lightPreference.addEventListener('change', event => {
    if (!hasThemeOverride) applyTheme(event.matches ? 'light' : 'dark');
  });
  toggle.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    hasThemeOverride = true;
    applyTheme(theme);
    try { localStorage.setItem('portfolio-theme', theme); } catch {}
  });

  const menu = document.querySelector('.nav-extra');
  if (menu) {
    document.addEventListener('click', event => {
      if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
    });
    document.addEventListener('focusin', event => {
      if (!menu.contains(event.target)) menu.open = false;
    });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
  }

  const language = document.documentElement.lang;
  const languageLink = document.getElementById('language-link');
  const url = new URL(location.href);
  // Keep the focus sequence consistent with the header at both breakpoints.
  const stacked = window.matchMedia('(max-width: 980px)');
  const nav = document.querySelector('.bar nav');
  function placeMenu() {
    const active = document.activeElement;
    if (stacked.matches) languageLink.after(nav);
    else toggle.before(nav);
    if (nav.contains(active)) active.focus({preventScroll: true});
  }
  placeMenu();
  stacked.addEventListener('change', placeMenu);

  const local = (en, ar) => language === 'ar' ? ar : en;
  const copy = document.getElementById('copy-email');
  if (navigator.clipboard?.writeText) {
    const status = document.getElementById('copy-status');
    const email = document.querySelector('.address bdi');
    let timer;
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(email.textContent);
        status.textContent = local('Email address copied', 'نُسخ عنوان البريد');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(email);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        status.textContent = local('Copy the selected address', 'انسخ العنوان المحدّد');
      }
      timer = setTimeout(() => { status.textContent = ''; }, 4000);
    });
  }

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

  const demo = document.getElementById('dedup-demo');
  if (demo) {
    const rows = [...demo.querySelectorAll('li')];
    const start = document.getElementById('lead-next');
    const reset = document.getElementById('lead-reset');
    const status = document.getElementById('lead-result');
    let saved, runs;
    const init = () => {
      saved = new Set(['DEMO0100']);
      runs = 0;
      status.textContent = '';
      for (const row of rows) row.querySelector('span').textContent = '';
      start.textContent = local('Check four records', 'افحص السجلات الأربعة');
      reset.textContent = local('Reset', 'إعادة');
    };
    init();
    reset.addEventListener('click', init);
    start.addEventListener('click', () => {
      const known = new Set(saved);
      for (const row of rows) {
        const key = row.querySelector('code').textContent.toUpperCase().replace(/[\s-]/g, '');
        const result = row.querySelector('span');
        result.dir = document.documentElement.dir;
        if (!/^DEMO\d{4}$/.test(key)) result.textContent = local('Invalid identifier', 'معرّف غير صالح');
        else if (known.has(key)) result.textContent = local('Already saved', 'محفوظ مسبقًا');
        else if (saved.has(key)) result.textContent = local('Repeat in this batch', 'مكرّر في الدفعة');
        else {
          saved.add(key);
          result.textContent = local('Added', 'تمت الإضافة');
        }
      }
      runs++;
      status.textContent = local('Run ' + runs + ' · New records added: ', 'التشغيل ' + runs + ' · عدد السجلات الجديدة ') + (saved.size - known.size);
      start.textContent = local('Run the same batch again', 'أعد تشغيل الدفعة نفسها');
    });
    demo.querySelector('.actions').hidden = false;
  }
  const question = document.getElementById('practice-equation');
  if (question) {
    question.querySelector('.actions').hidden = false;
    question.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => {
      document.getElementById('equation-answer').textContent = button.dataset.choice === 'b'
        ? local('Correct. The middle terms cancel and 4 × 4 gives 16.', 'إجابة صحيحة. يختفي الحدّان الأوسطان عند الجمع وحاصل ضرب ٤ في ٤ هو ١٦.')
        : local('Try again. The factors need opposite signs and the same number.', 'حاول مرة أخرى. ابحث عن العدد نفسه بإشارتين متعاكستين.');
    }));
  }
  const quiz = document.getElementById('quiz-demo');
  if (quiz) {
    const status = document.getElementById('score-output');
    const pending = status.textContent;
    quiz.querySelector('.actions').hidden = false;
    quiz.querySelectorAll('[data-score]').forEach(button => button.addEventListener('click', () => {
      const score = button.dataset.score;
      status.textContent = score === 'reset' ? pending : score === '1'
        ? local('2 of 2 points · 100% final · Both answers graded', 'نقطتان من نقطتين، النتيجة النهائية ١٠٠٪، اكتمل التصحيح')
        : local('1 of 2 points · 50% final · Both answers graded', 'نقطة من نقطتين، النتيجة النهائية ٥٠٪، اكتمل التصحيح');
    }));
  }

  // Local event hooks only. No identifiers, storage or outbound analytics requests.
  function signal(action, target) {
    document.dispatchEvent(new CustomEvent('portfolio:interaction', {
      detail: {action, target, language}
    }));
  }
  document.addEventListener('click', event => {
    const a = event.target.closest('a[href]');
    if (!a) return;
    if (a.protocol === 'mailto:') signal('contact', 'email');
    else if (a.protocol === 'tel:') signal('contact', 'phone');
    else if (a.hostname === 'wa.me') signal('contact', 'whatsapp');
    else if (a.pathname.endsWith('.pdf')) signal('resume', 'pdf');
    else if (a.pathname.includes('lead-dedup')) signal('example', 'crm');
    else if (a.origin === location.origin && a.pathname !== location.pathname && /^\/(ar\/)?projects\/[a-z-]+\/$/.test(a.pathname)) signal('project', a.pathname.split('/').at(-2));
  });

  const legacyLanguage = url.searchParams.get('lang');

  if (legacyLanguage === 'ar' || legacyLanguage === 'en') {
    url.searchParams.delete('lang');
    if (legacyLanguage !== language) {
      url.pathname = new URL(languageLink.href).pathname;
      location.replace(url);
      return;
    }
    history.replaceState(history.state, '', url);
  }

  const projectRedirects = document.getElementById('project-redirects');
  const projectLinks = projectRedirects ? JSON.parse(projectRedirects.textContent) : null;

  function followFragment() {
    languageLink.hash = location.hash;
    if (!location.hash) return;
    const anchor = location.hash.slice(1);
    if (projectLinks && Object.hasOwn(projectLinks, anchor)) {
      location.replace(projectLinks[anchor]);
      return;
    }

    // Reveal archived projects when following an existing deep link.
    const target = document.getElementById(anchor);
    if (target?.matches('details.practice') && !target.open) {
      target.open = true;
      target.scrollIntoView();
    }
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
  // A repeated click on the same fragment does not fire hashchange.
  document.querySelectorAll('.case-navigation a').forEach(link => {
    link.addEventListener('click', () => {
      if (link.hash === location.hash) followFragment();
    });
  });

  const dialog = document.getElementById('viewer');
  if (typeof dialog.showModal !== 'function') return;
  const frame = document.getElementById('gallery-frame');
  const caption = document.getElementById('gallery-caption');
  const original = document.getElementById('original');
  original.target = '_blank';
  original.rel = 'noopener';
  const enlarged = new Image();
  enlarged.id = 'viewer-img';
  frame.append(enlarged);
  enlarged.addEventListener('error', () => {
    caption.textContent = local('Unable to load the image. Try opening it in a new tab.', 'تعذّر تحميل الصورة. جرّب فتح الأصل في علامة تبويب جديدة.');
  });

  const prevImage = document.getElementById('gallery-prev');
  const nextImage = document.getElementById('gallery-next');
  const position = document.getElementById('gallery-position');
  let photos, photoIndex;
  function showPhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    const link = photos[photoIndex];
    enlarged.src = link.href;
    enlarged.alt = link.querySelector('img').alt;
    original.href = link.href;
    caption.textContent =
      link.closest('figure').querySelector('figcaption')?.textContent.trim() || enlarged.alt;
    position.value = (photoIndex + 1) + ' / ' + photos.length;
    prevImage.hidden = nextImage.hidden = position.hidden = photos.length < 2;
  }
  document.querySelectorAll('.gallery a').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photos = [...link.closest('.gallery').querySelectorAll('a')];
      showPhoto(photos.indexOf(link));
      dialog.showModal();
      document.getElementById('close').focus();
    });
  });
  prevImage.addEventListener('click', () => showPhoto(photoIndex - 1));
  nextImage.addEventListener('click', () => showPhoto(photoIndex + 1));
  function movePhoto(direction) {
    if (photos.length > 1) showPhoto(photoIndex + (language === 'ar' ? -direction : direction));
  }
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      movePhoto(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  // Preserve native vertical scrolling and pinch zoom. Only a deliberate
  // single-finger horizontal swipe should advance the gallery.
  let startTouch;
  frame.addEventListener('touchstart', event => {
    startTouch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  frame.addEventListener('touchcancel', () => { startTouch = null; });
  frame.addEventListener('touchend', event => {
    if (!startTouch) return;
    const dx = event.changedTouches[0].clientX - startTouch.clientX;
    const dy = event.changedTouches[0].clientY - startTouch.clientY;
    startTouch = null;
    if (window.visualViewport?.scale > 1 || Math.abs(dx) < 44 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
    movePhoto(dx < 0 ? 1 : -1);
  });
  document.getElementById('close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
