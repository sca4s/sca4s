// Direction-aware cursor + ASCII field. Runs frames only while something is moving, so idle cost is zero.
(() => {
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const cur = document.getElementById('cur'), cv = [...document.querySelectorAll('canvas')], [x0, x1] = cv.map(c => c.getContext('2d'));
  const S = 20, CH = '0101010123456789ABCDEF<>/{};', F = 'ui-monospace,Menlo,Consolas,monospace';
  const FS = Array.from({ length: 6 }, (_, i) => `${(S - 6) * (1 + .3 * i / 5)}px ${F}`);
  let W, H, cols, rows, cells = [], pg = 'dark', mx = 0, my = 0, vx = 0, vy = 0, hA = 0, tA = -2.36, ang = -2.36;
  let seen = 0, on = 0, last = 0, lt = null, hov = false;
  if (fine) document.documentElement.classList.add('cx');
  const ink = () => pg === 'dark' ? '255,255,255' : '0,0,0';

  function base() {
    x0.clearRect(0, 0, W, H); x0.font = `${S - 6}px ${F}`; x0.textAlign = 'center'; x0.textBaseline = 'middle';
    x0.fillStyle = `rgba(${ink()},.13)`;
    cells.forEach((c, i) => x0.fillText(c.ch, (i % cols + .5) * S, ((i / cols | 0) + .5) * S));
  }
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cols = Math.ceil(W / S); rows = Math.ceil(H / S);
    cv.forEach(c => { c.width = W * d; c.height = H * d });
    [x0, x1].forEach(x => x.setTransform(d, 0, 0, d, 0, 0));
    cells = Array.from({ length: cols * rows }, () => ({ ch: CH[Math.random() * CH.length | 0], l: 0, g: 0 }));
    x1.textAlign = 'center'; x1.textBaseline = 'middle'; base();
  }
  size();
  addEventListener('resize', () => { if (innerWidth !== W || Math.abs(innerHeight - H) > 160) size() });
  document.addEventListener('pg', e => { pg = e.detail; base(); kick() });

  const kick = () => { if (!on) { on = 1; last = performance.now(); requestAnimationFrame(loop) } };

  function loop(t) {
    const dt = Math.min(50, t - last); last = t;
    const d = tA - ang, da = Math.atan2(Math.sin(d), Math.cos(d)); ang += da * .25;
    if (fine) { cur.style.translate = `${mx}px ${my}px`; cur.style.rotate = `${ang}rad` }
    x1.clearRect(0, 0, W, H);
    const bg = pg === 'dark' ? '#000' : '#fff', ik = ink(); let n = 0, cf = '';
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]; if (c.l <= 0) continue;
      c.l = Math.max(0, c.l - dt / 800); if (!c.l) { c.g = 0; continue }
      n++;
      const x = (i % cols) * S, y = (i / cols | 0) * S, f = FS[Math.round(c.l * 5)];
      x1.fillStyle = bg; x1.fillRect(x, y, S, S);
      if (f !== cf) x1.font = cf = f;
      x1.fillStyle = c.g && c.l > .4 ? '#00ff41' : `rgba(${ik},${.13 + .87 * c.l})`;
      x1.fillText(c.ch, x + S / 2, y + S / 2);
    }
    if (n || Math.abs(da) > .01) requestAnimationFrame(loop); else on = 0;
  }

  addEventListener('pointermove', e => {
    const dx = e.clientX - mx, dy = e.clientY - my; mx = e.clientX; my = e.clientY;
    if (!seen) { seen = 1; cur.style.opacity = 1; kick(); return }
    if (e.target !== lt) {
      lt = e.target; const t = lt.closest?.('[data-theme]');
      cur.style.color = (t ? t.dataset.theme : pg) === 'light' ? '#000' : '#fff';
      hov = !!lt.closest?.('a,button,input'); cur.classList.toggle('big', hov);
    }
    vx = vx * .7 + dx * .3; vy = vy * .7 + dy * .3;
    if (Math.hypot(vx, vy) > 1.5) hA = Math.atan2(vy, vx);
    tA = hov ? -2.36 : hA;                       // classic pointer angle over buttons, no flicking
    if (Math.hypot(dx, dy) >= 2) {
      const ax = mx + Math.cos(hA) * S * 2.5, ay = my + Math.sin(hA) * S * 2.5, R = S * 3.2;
      for (let r = Math.max(0, (ay - R) / S | 0); r <= Math.min(rows - 1, (ay + R) / S | 0); r++)
        for (let k = Math.max(0, (ax - R) / S | 0); k <= Math.min(cols - 1, (ax + R) / S | 0); k++) {
          const l = 1 - Math.hypot((k + .5) * S - ax, (r + .5) * S - ay) / R, c = cells[r * cols + k];
          if (l > c.l) c.l = l;
        }
      const hc = cells[(my / S | 0) * cols + (mx / S | 0)];
      if (hc) { hc.l = 1; hc.g = 1 }
    }
    kick();
  }, { passive: true });
})();
