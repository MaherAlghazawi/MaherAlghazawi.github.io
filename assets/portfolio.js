(function () {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  toggle.hidden = false;
  toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  toggle.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    toggle.setAttribute('aria-pressed', String(dark));
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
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
