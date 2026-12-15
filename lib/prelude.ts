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
  const listeners = new AbortController();
  const options = { passive: true, signal: listeners.signal };
  let wheelDistance = 0;
  let lastWheel = 0;
  let touch = null;

  function finish() {
    root.classList.remove('with-prelude', 'opening-invitation');
    document.querySelector('#home h1')?.focus({ preventScroll: true });
  }
  function enter() {
    listeners.abort();
    try { sessionStorage.setItem('lm-prelude', '1'); } catch {}
    root.classList.add('opening-invitation');
    const panel = document.querySelector('.prelude-leaf.lower');
    const motions = panel?.getAnimations?.() || [];
    Promise.allSettled(motions.map(animation => animation.finished)).then(finish);
  }
  document.addEventListener('click', event => {
    if (event.target.closest?.('#enter-invitation')) enter();
  }, options);
  document.addEventListener('wheel', event => {
    if (event.ctrlKey || event.deltaY <= 0 || Math.abs(event.deltaX) > event.deltaY) {
      wheelDistance = 0;
      return;
    }
    if (event.timeStamp - lastWheel > 220) wheelDistance = 0;
    lastWheel = event.timeStamp;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    wheelDistance += event.deltaY * unit;
    if (wheelDistance >= 55) enter();
  }, options);
  document.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, options);
  document.addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1) { touch = null; return; }
    const point = event.touches[0];
    const rise = touch.clientY - point.clientY;
    if (rise >= 48 && rise > Math.abs(touch.clientX - point.clientX) * 1.25) enter();
  }, options);
  document.addEventListener('touchend', () => { touch = null; }, options);
  document.addEventListener('touchcancel', () => { touch = null; }, options);
})();`
