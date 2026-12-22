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
  let target = 0, position = 0, lastFrame = 0, frame = 0, settling = 0;
  let motions, touch, touchStartProgress, committed = false;
  const clamp = n => Math.min(1, Math.max(0, n));

  function finish() {
    listeners.abort();
    clearTimeout(settling);
    root.classList.remove('with-prelude', 'opening-invitation');
    document.dispatchEvent(new Event('invitation-opened'));
    try { sessionStorage.setItem('lm-prelude', '1'); } catch {}
    document.querySelector('#home h1')?.focus({ preventScroll: true });
  }
  function paint(time) {
    const dt = Math.min(40, Math.max(1, time-lastFrame));
    lastFrame = time;
    const delta = target-position;
    // Limit sudden trackpad jumps while following the finger closely on small pulls.
    const step = Math.sign(delta)*Math.min(Math.abs(delta)*(1-Math.exp(-dt/68)), dt/(committed?1450:850));
    position = Math.abs(delta)<.0006 ? target : position+step;
    for (const motion of motions) motion.currentTime = position*1920;
    if (position===1 && committed) return finish();
    if (position===0 && target===0) {
      root.classList.remove('opening-invitation'); motions=undefined; frame=0; return;
    }
    frame = position===target ? 0 : requestAnimationFrame(paint);
  }
  function pull(value) {
    target=clamp(value);
    if (!motions) {
      if (!target) return;
      root.classList.add('opening-invitation');
      motions=document.getElementById('prelude')?.getAnimations?.({subtree:true}) || [];
      if (!motions.length) return finish();
      for (const motion of motions) motion.pause();
    }
    if (!frame) { lastFrame=performance.now(); frame=requestAnimationFrame(paint); }
  }
  function commit() {
    if (committed) return;
    committed=true;
    clearTimeout(settling);
    // Start inside the opening gesture, before the animation yields to the browser.
    const music=document.getElementById('wedding-music');
    if (music?.paused) music.play().catch(()=>{ /* Playback may be blocked for wheel gestures. */ });
    pull(1);
  }
  function settle() { if (target>=.36) commit(); else pull(0); }
  document.addEventListener('click', event => {
    if (event.target.closest?.('#enter-invitation')) commit();
  }, options);
  document.addEventListener('wheel', event => {
    if (committed || event.ctrlKey || Math.abs(event.deltaX)>Math.abs(event.deltaY)) return;
    const unit=event.deltaMode===1?16:event.deltaMode===2?innerHeight:1;
    pull(target+event.deltaY*unit/320);
    clearTimeout(settling);
    if (target>=.96) commit(); else settling=setTimeout(settle,190);
  }, options);
  document.addEventListener('touchstart', event => {
    if(committed)return;
    clearTimeout(settling);
    touch=event.touches.length===1?event.touches[0]:null;
    touchStartProgress=target;
  }, options);
  document.addEventListener('touchmove', event => {
    if(committed || !touch || event.touches.length!==1){touch=null;return;}
    const point=event.touches[0], rise=touch.clientY-point.clientY;
    if(Math.abs(rise)>Math.abs(touch.clientX-point.clientX)*1.2)
      pull(touchStartProgress+rise/Math.min(225,innerHeight*.29));
  }, options);
  document.addEventListener('touchend',()=>{if(touch && !committed)settle(); touch=null;}, options);
  document.addEventListener('touchcancel',()=>{touch=null;if(!committed)pull(0);}, options);
  preference.addEventListener('change',()=>{if(preference.matches){cancelAnimationFrame(frame);finish();}}, {signal:listeners.signal});
})();`
