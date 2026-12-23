(() => {
  const root = document.getElementById('pr-slider');
  if (!root) return;
  const $ = id => document.getElementById(id);
  const slides = [...root.querySelectorAll('.pr-slide')];
  const stage = $('pr-stage'), play = $('pr-play');
  let i = 0, timer, hover = false, focus = false, seen = true, x = null, y = 0;
  let stopped = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dots = slides.map((_, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Go to slide ' + (n + 1));
    b.onclick = () => go(n);
    return $('pr-dots').appendChild(b);
  });
  function schedule() {
    clearTimeout(timer);
    if (!(stopped || hover || focus || !seen || document.hidden)) timer = setTimeout(() => go(i + 1), 5000);
  }
  function go(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
    dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
    schedule();
  }
  function label() {
    play.textContent = stopped ? '▶' : '❚❚';
    play.setAttribute('aria-label', stopped ? 'Start autoplay' : 'Pause autoplay');
  }
  $('pr-prev').onclick = () => go(i - 1);
  $('pr-next').onclick = () => go(i + 1);
  play.onclick = () => { stopped = !stopped; focus = false; label(); schedule(); };
  // hover pause applies to a real mouse only, so a tap on Android does not freeze the slider
  root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; schedule(); } });
  root.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hover = false; schedule(); } });
  root.addEventListener('focusin', e => { focus = e.target.matches(':focus-visible'); schedule(); });
  root.addEventListener('focusout', () => { focus = false; schedule(); });
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') go(i - 1);
    if (e.key === 'ArrowRight') go(i + 1);
  });
  stage.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; clearTimeout(timer); }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (x === null) return;
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    x = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1)); else schedule();
  });
  stage.addEventListener('touchcancel', () => { x = null; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { seen = e.isIntersecting; schedule(); }).observe(root);
  label();
  go(0);
})();
