// Per-section dark/light flip. Only the tint+text layer (.w) is cloned and masked; the blur layer is never touched.
(() => {
  const D = 1200, busy = new WeakSet(), $$ = s => [...document.querySelectorAll(s)];
  function flip(el, delay = 0) {
    if (busy.has(el)) return;
    const to = el.dataset.theme === 'dark' ? 'light' : 'dark', sec = el.closest('.sec');
    if ((sec && !sec.classList.contains('in')) || matchMedia('(prefers-reduced-motion:reduce)').matches) { el.dataset.theme = to; return }
    busy.add(el);
    const g = el.cloneNode(true);
    g.removeAttribute('id'); g.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    g.dataset.theme = to; g.classList.add('ghost'); g.inert = true; g.setAttribute('aria-hidden', 'true');
    g.style.animationDelay = el.style.animationDelay = delay + 'ms';
    el.classList.add('out'); (sec || el.parentNode).append(g);
    setTimeout(() => {
      el.dataset.theme = to; el.classList.remove('out'); el.style.animationDelay = ''; g.remove(); busy.delete(el);
    }, D + delay + 60);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.tg'); if (!b) return;
    if (b.id !== 'all') return flip(b.closest('[data-theme]'));
    const pg = $$('.pg:not(.ghost)')[0]; if (busy.has(pg)) return;
    const next = pg.dataset.theme === 'dark' ? 'light' : 'dark';
    flip(pg);
    setTimeout(() => document.dispatchEvent(new CustomEvent('pg', { detail: next })), D * .45);
    $$('.w:not(.ghost)').forEach(w => w.dataset.theme !== next &&
      flip(w, Math.max(0, Math.min(w.getBoundingClientRect().top, innerHeight)) * .3));
  });
})();
