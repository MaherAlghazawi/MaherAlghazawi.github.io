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
    else if (nav.nextElementSibling !== toggle) toggle.before(nav);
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
  let projectLinks;

  function followFragment() {
    languageLink.hash = location.hash;
    if (!location.hash) return;
    const anchor = location.hash.slice(1);
    // Only legacy deep links need the redirect table.
    if (projectRedirects && !projectLinks) projectLinks = JSON.parse(projectRedirects.textContent);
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
  // The browser sometimes stays at the top when a link opens another page at a section.
  window.addEventListener('load', () => {
    if (!location.hash || window.scrollY > 0) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, {once: true});
  // A repeated click on the same fragment does not fire hashchange.
  document.querySelectorAll('.case-navigation a').forEach(link => {
    link.addEventListener('click', () => {
      if (link.hash === location.hash) followFragment();
    });
  });

  const dialog = document.getElementById('viewer');
  if (!dialog?.showModal || !document.querySelector('.gallery a')) return;
  let openPhoto;
  document.addEventListener('click', event => {
    const link = event.target.closest('.gallery a');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // Image decoding and dialog controls are only needed after a visitor opens a photo.
    if (!openPhoto) openPhoto = createGallery();
    openPhoto(link);
  });

  function createGallery() {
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

    return link => {
      photos = [...link.closest('.gallery').querySelectorAll('a')];
      showPhoto(photos.indexOf(link));
      dialog.showModal();
      document.getElementById('close').focus();
    };
  }
})();
