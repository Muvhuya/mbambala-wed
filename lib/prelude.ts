// Start before first paint. A short fail-open timer also works before hydration.
export const startPrelude = `(() => {
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = performance.getEntriesByType('navigation')[0];
  if (location.pathname === '/' && nav?.type === 'reload') {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    const showWelcome = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    showWelcome();
    window.addEventListener('pageshow', () => {
      showWelcome();
      // Browsers can apply saved scroll offsets after dispatching pageshow.
      requestAnimationFrame(() => {
        showWelcome();
        history.scrollRestoration = restoration;
      });
    }, { once: true });
    return;
  }
  if (preference.matches || location.hash || (nav && nav.type !== 'navigate')) return;
  try {
    if (sessionStorage.getItem('lm-prelude')) return;
    sessionStorage.setItem('lm-prelude', '1');
  } catch { return; }
  root.classList.add('with-prelude');
  function leave() {
    root.classList.remove('with-prelude');
    clearTimeout(timer);
    for (const event of events) window.removeEventListener(event, leave);
    preference.removeEventListener('change',leave);
    document.removeEventListener('click',clicked);
  }
  function clicked(e) { if (e.target.closest?.('#skip-prelude')) leave(); }
  const events = ['keydown','wheel','touchmove','scroll','hashchange','pagehide'];
  for (const event of events) window.addEventListener(event, leave, {passive:true});
  preference.addEventListener('change',leave);
  document.addEventListener('click',clicked);
  const timer = setTimeout(leave, 2180);
})();`
