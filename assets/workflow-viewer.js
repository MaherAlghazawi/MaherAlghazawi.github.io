// Loaded only on pages with zoomable workflow diagrams or editor captures.
(() => {
  const language = document.documentElement.lang;
  const local = (en, ar) => language === 'ar' ? ar : en;
  const stacked = window.matchMedia('(max-width: 980px)');
  const workflowViewer = document.getElementById('workflow-viewer');
  if (typeof workflowViewer.showModal !== 'function') return;
  const viewport = document.getElementById('workflow-viewport');
  const visual = new Image();
  visual.id = 'workflow-img';
  document.getElementById('workflow-canvas').prepend(visual);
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
    document.getElementById('workflow-smaller').disabled = mode === 'fit';
    document.getElementById('workflow-larger').disabled = zoom >= 3;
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
    const centerX = fullWidth * zoom <= viewport.clientWidth ? fullWidth / 2 : (viewport.scrollLeft + viewport.clientWidth / 2) / zoom;
    const centerY = fullHeight * zoom <= viewport.clientHeight ? fullHeight / 2 : (viewport.scrollTop + viewport.clientHeight / 2) / zoom;
    mode = 'manual';
    const minimum = Math.min(1, viewport.clientWidth / fullWidth, viewport.clientHeight / fullHeight);
    if (value <= minimum) fitWorkflow();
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
  workflowViewer.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '+' || event.key === '=') zoomAroundCenter(zoom * 1.5);
    else if (event.key === '-') zoomAroundCenter(zoom / 1.5);
    else if (event.key === '0') fitWorkflow();
    else return;
    event.preventDefault();
  });
  window.addEventListener('resize', () => {
    if (!workflowViewer.open) return;
    if (mode === 'fit') fitWorkflow();
    else if (mode === 'stage') goToStage(current);
  });
})();
