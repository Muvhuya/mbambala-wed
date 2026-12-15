// Set up the welcome screen before paint so its button works before hydration.
export const startPrelude = `(() => {
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = performance.getEntriesByType('navigation')[0];
  const reload = nav?.type === 'reload';
  if (location.pathname !== '/') return;
  if (reload) {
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
  }
  if (preference.matches || location.hash || nav?.type === 'back_forward') return;
  try {
    if (!reload && sessionStorage.getItem('lm-prelude')) return;
  } catch {}
  root.classList.add('with-prelude');
  function enter(event) {
    if (!event.target.closest?.('#enter-invitation')) return;
    try { sessionStorage.setItem('lm-prelude', '1'); } catch {}
    root.classList.remove('with-prelude');
    document.removeEventListener('click', enter);
    document.querySelector('#home h1')?.focus({ preventScroll: true });
  }
  document.addEventListener('click', enter);
})();`
