// Counts page views and contact clicks with GoatCounter. No cookies and no third-party script.
(() => {
  const endpoint = document.currentScript.dataset.endpoint;
  // The owner opens /#skip-count once per browser to leave their own visits out, and /#count to undo it.
  let skip = false;
  try {
    if (location.hash === '#skip-count') localStorage.setItem('portfolio-skip-count', '1');
    if (location.hash === '#count') localStorage.removeItem('portfolio-skip-count');
    skip = localStorage.getItem('portfolio-skip-count') === '1';
  } catch {}
  if (skip || location.hostname !== 'maheralghazawi.com' || navigator.webdriver) return;

  function send(values) {
    const query = new URLSearchParams({...values, s: screen.width, rnd: Math.random().toString(36).slice(2, 7)});
    try { navigator.sendBeacon(`${endpoint}?${query}`); } catch {}
  }

  function countView() {
    const view = {p: location.pathname, t: document.title};
    if (document.referrer && !document.referrer.startsWith(`${location.origin}/`)) view.r = document.referrer;
    // Only campaign tags are passed on from the address, nothing else in it.
    const tags = [...new URLSearchParams(location.search)].filter(([name]) => name.startsWith('utm_'));
    if (tags.length) view.q = `?${new URLSearchParams(tags)}`;
    send(view);
  }
  if (document.visibilityState === 'visible') countView();
  else document.addEventListener('visibilitychange', countView, {once: true});

  // The replay demonstrates idempotency. Count each milestone once per page.
  const language = document.documentElement.lang;
  const demo = document.getElementById('lead-next');
  if (demo) {
    for (const stage of ['start', 'complete']) {
      demo.addEventListener('dedup-' + stage, () => {
        send({p: 'dedup-' + stage + '-' + language, t: 'Duplicate check ' + stage, e: 'true', r: location.pathname});
      }, {once: true});
    }
  }
  const clicks = [
    ['https://cal.com/', 'book-call', 'Book a call'],
    ['mailto:', 'email', 'Email'],
    ['https://wa.me/', 'whatsapp', 'WhatsApp'],
    ['tel:', 'phone', 'Phone'],
    [`${location.origin}/maher-alghazawi-cv`, 'cv', 'Résumé']
  ];
  function countClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest('a[href]');
    const match = link && clicks.find(([start]) => link.href.startsWith(start));
    if (!match) return;
    const placement = link.closest('.hero') ? 'hero' : 'footer';
    const name = match[1] === 'book-call' ? 'book-call-' + language + '-' + placement : match[1];
    send({p: name, t: match[2], e: 'true', r: location.pathname});
  }
  document.addEventListener('click', countClick);
  document.addEventListener('auxclick', countClick);
})();
