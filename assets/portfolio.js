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

  const highlights = document.getElementById('hero-highlights');
  if (highlights) {
    const hero = highlights.parentElement;
    const featured = document.querySelector('#featured .wrap');
    const compact = window.matchMedia('(max-width: 520px)');
    function placeHighlights() {
      const active = document.activeElement;
      (compact.matches ? featured : hero).append(highlights);
      if (highlights.contains(active)) active.focus({preventScroll: true});
    }
    placeHighlights();
    compact.addEventListener('change', placeHighlights);
  }

  const local = (en, ar) => language === 'ar' ? ar : en;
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
    if (target?.matches("details.practice")) target.open = true;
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

  const workflowViewer = document.getElementById('workflow-viewer');
  const viewport = document.getElementById('workflow-viewport');
  const visual = document.getElementById('workflow-img');
  const zoomOutput = document.getElementById('workflow-zoom');
  const panel = document.getElementById('workflow-canvas');
  const marker = document.getElementById('workflow-focus');
  const stages = document.getElementById('workflow-stages');
  const stageOutput = document.getElementById('workflow-stage');
  const previous = document.getElementById('workflow-prev');
  const next = document.getElementById('workflow-next');
  let fullWidth, fullHeight, zoom, stops, current, mode;

  const compact = document.getElementById('workflow-compact');
  function setCompact(value) {
    workflowViewer.classList.toggle('compact', value);
    compact.setAttribute('aria-expanded', String(!value));
    compact.textContent = value ? local('Show steps', 'عرض الخطوات') : local('Hide steps', 'إخفاء الخطوات');
  }
  compact.addEventListener('click', () => {
    setCompact(!workflowViewer.classList.contains('compact'));
    if (mode === 'fit') fitWorkflow();
    else if (mode === 'stage') goToStage(current);
  });
  workflowViewer.addEventListener('close', () => setCompact(false));
  stacked.addEventListener('change', () => { if (!stacked.matches) setCompact(false); });

  function setZoom(scale, x, y) {
    zoom = scale;
    panel.style.width = (fullWidth * zoom) + 'px';
    panel.style.height = (fullHeight * zoom) + 'px';
    zoomOutput.value = Math.max(1, Math.round(zoom * 100)) + '%';
    viewport.scrollTo(
      x * zoom - viewport.clientWidth / 2,
      y * zoom - viewport.clientHeight / 2
    );
  }

  function fitWorkflow() {
    mode = 'fit';
    marker.hidden = true;
    stageOutput.value = language === 'ar' ? 'المخطط الكامل' : 'Full diagram';
    previous.disabled = true;
    next.disabled = false;
    current = -1;
    setZoom(Math.min(1, viewport.clientWidth / fullWidth, viewport.clientHeight / fullHeight), 0, 0);
  }

  function goToStage(index) {
    if (!stops[index]) return;
    mode = 'stage';
    current = index;
    const stop = stops[index];
    stageOutput.value = (index + 1) + ' / ' + stops.length + ' · ' + stop[language];
    previous.disabled = index === 0;
    next.disabled = index === stops.length - 1;
    // The trigger can be in the middle of a diagram with parallel branches.
    marker.style.left = (100 * stop.x / fullWidth) + '%';
    marker.style.top = (100 * stop.y / fullHeight) + '%';
    marker.style.width = (100 * stop.w / fullWidth) + '%';
    marker.style.height = (100 * stop.h / fullHeight) + '%';
    marker.hidden = false;
    setZoom(1, stop.x, stop.y);
  }

  function zoomAroundCenter(value) {
    if (mode === 'fit' && stops.length) {
      goToStage(0);
      if (value <= 1) return;
    }
    const centerX = fullWidth * zoom <= viewport.clientWidth ? fullWidth / 2 : (viewport.scrollLeft + viewport.clientWidth / 2) / zoom;
    const centerY = fullHeight * zoom <= viewport.clientHeight ? fullHeight / 2 : (viewport.scrollTop + viewport.clientHeight / 2) / zoom;
    mode = 'manual';
    const minimum = Math.min(1, viewport.clientWidth / fullWidth, viewport.clientHeight / fullHeight);
    if (value < 1 && value <= minimum) fitWorkflow();
    else setZoom(Math.min(3, value), centerX, centerY);
  }

  document.querySelectorAll('[data-workflow-image]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const preview = link.querySelector('img');
      fullWidth = Number(preview.getAttribute('width'));
      fullHeight = Number(preview.getAttribute('height'));
      visual.alt = preview.alt;
      visual.src = link.href;
      stops = JSON.parse(link.dataset.stages || '[]');
      stages.hidden = !stops.length;
      compact.hidden = !stops.length;
      setCompact(false);
      workflowViewer.showModal();
      if (stops.length) goToStage(0);
      else fitWorkflow();
    });
  });
  document.getElementById('workflow-start').addEventListener('click', () => goToStage(0));
  previous.addEventListener('click', () => goToStage(current - 1));
  next.addEventListener('click', () => goToStage(current + 1));
  document.getElementById('workflow-fit').addEventListener('click', fitWorkflow);
  document.getElementById('workflow-actual').addEventListener('click', () => zoomAroundCenter(1));
  document.getElementById('workflow-smaller').addEventListener('click', () => {
    if (mode !== 'fit') zoomAroundCenter(zoom / 1.5);
  });
  document.getElementById('workflow-larger').addEventListener('click', () => zoomAroundCenter(zoom * 1.5));
  document.getElementById('workflow-close').addEventListener('click', () => workflowViewer.close());
  window.addEventListener('resize', () => {
    if (!workflowViewer.open) return;
    if (mode === 'fit') fitWorkflow();
    else if (mode === 'stage') goToStage(current);
  });
})();
