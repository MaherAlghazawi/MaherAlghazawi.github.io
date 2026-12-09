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
  let fullWidth, fullHeight, zoom;
  let fitActive = false;

  function setZoom(scale, keepCenter) {
    const centerX = keepCenter ? (viewport.scrollLeft + viewport.clientWidth / 2) / zoom : 0;
    const centerY = keepCenter ? (viewport.scrollTop + viewport.clientHeight / 2) / zoom : 0;
    zoom = scale;
    visual.style.width = (fullWidth * zoom) + 'px';
    zoomOutput.value = Math.max(1, Math.round(zoom * 100)) + '%';
    viewport.scrollTo(
      centerX * zoom - viewport.clientWidth / 2,
      centerY * zoom - viewport.clientHeight / 2
    );
  }

  function fitWorkflow() {
    fitActive = true;
    setZoom(Math.min(1, viewport.clientWidth / fullWidth, viewport.clientHeight / fullHeight), false);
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
      workflowViewer.showModal();
      fitWorkflow();
    });
  });
  document.getElementById('workflow-fit').addEventListener('click', fitWorkflow);
  document.getElementById('workflow-actual').addEventListener('click', () => {
    fitActive = false;
    setZoom(1, true);
  });
  document.getElementById('workflow-smaller').addEventListener('click', () => {
    fitActive = false;
    setZoom(Math.max(0.01, zoom / 1.5), true);
  });
  document.getElementById('workflow-larger').addEventListener('click', () => {
    fitActive = false;
    setZoom(Math.min(3, zoom * 1.5), true);
  });
  document.getElementById('workflow-close').addEventListener('click', () => workflowViewer.close());
  window.addEventListener('resize', () => {
    if (workflowViewer.open && fitActive) fitWorkflow();
  });
})();
