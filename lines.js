/* Перший екран: лінії-контури, як на текстурах Hamsters. Вони обтікають текст і курсор, повільно дрейфують. */
(() => {
  const cv = document.getElementById('lines');
  const hero = document.getElementById('hero');
  const body = document.getElementById('hero-body');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, dpr = 1, box = null, N = 0, gap = 0;
  let mx = -9999, my = -9999, tx = -9999, ty = -9999;
  let t = 0, raf = 0, visible = true;

  // гладкий шум із суми синусів: дешево і без бібліотек
  const wave = (x, i, k) =>
    Math.sin(x * 0.0046 + i * 0.21 + k * 0.6) * 0.55 +
    Math.sin(x * 0.0103 - i * 0.13 + k * 1.1 + 1.7) * 0.3 +
    Math.sin(x * 0.0217 + i * 0.37 - k * 0.8 + 4.1) * 0.15;
  const smooth = (a, b, v) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };

  function size() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    // реальні межі тексту, а не ширина контейнера
    let b = { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 };
    [...body.querySelectorAll('h1 span, p, .btn')].forEach(n => {
      const rg = document.createRange(); rg.selectNodeContents(n);
      [...(n.classList.contains('btn') ? [n.getBoundingClientRect()] : rg.getClientRects())].forEach(q => {
        if (!q.width) return;
        b.left = Math.min(b.left, q.left); b.right = Math.max(b.right, q.right + (n.classList.contains('btn') ? 6 : 0));
        b.top = Math.min(b.top, q.top); b.bottom = Math.max(b.bottom, q.bottom + (n.classList.contains('btn') ? 6 : 0));
      });
    });
    const m = W < 720 ? 14 : 36;
    box = { x0: b.left - r.left - m, x1: b.right - r.left + m, y0: b.top - r.top - m, y1: b.bottom - r.top + m };
    gap = W < 720 ? 15 : 19;
    N = Math.ceil((H + 160) / gap);
    draw();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = W < 720 ? 1.1 : 1.4;
    ctx.lineJoin = 'round';
    const narrow = W < 720;
    const step = narrow ? 6 : 8;
    const cy = (box.y0 + box.y1) / 2;
    for (let i = 0; i < N; i++) {
      const y0 = -80 + i * gap;
      // по яку x лінія починається: зліва лінії «з’являються» нерівно, як на текстурах
      const start = -step;
      ctx.beginPath();
      let first = true;
      for (let x = start; x <= W + step; x += step) {
        const amp = (narrow ? 22 : 48) * (0.18 + 0.82 * smooth(narrow ? 0 : W * 0.3, W, x));
        let y = y0 + amp * wave(x, i, t);
        // обтікання текстового блоку: лінії стискаються над і під ним
        {
          const wx = (box.x0 < 40 ? 1 : smooth(box.x0 - 200, box.x0, x)) * (1 - smooth(box.x1, box.x1 + 320, x));
          if (wx > 0) {
            let ty2;
            if (y0 < cy) { const top = -80; ty2 = top + (y - top) * Math.max(0, (box.y0 - top)) / Math.max(1, cy - top); }
            else { const bot = H + 80; ty2 = bot - (bot - y) * Math.max(0, (bot - box.y1)) / Math.max(1, bot - cy); }
            y = y + (ty2 - y) * wx;
          }
        }
        // курсор розсовує лінії
        const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
        if (d2 < 40000) y += (dy >= 0 ? 1 : -1) * 46 * Math.exp(-d2 / 5200);
        if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function frame() {
    raf = 0;
    if (!visible || still.matches) return;
    t += 0.0035;
    mx += (tx - mx) * 0.12; my += (ty - my) * 0.12;
    draw();
    raf = requestAnimationFrame(frame);
  }
  const go = () => { if (!raf && visible && !still.matches) raf = requestAnimationFrame(frame); };

  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (mx < -9000) { mx = tx; my = ty; }
    if (still.matches) { mx = tx; my = ty; draw(); }
  });
  hero.addEventListener('pointerleave', () => { tx = ty = -9999; mx = my = -9999; if (still.matches) draw(); });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; go(); }).observe(hero);
  new ResizeObserver(size).observe(hero);
  document.fonts && document.fonts.ready.then(size);
  still.addEventListener('change', () => { draw(); go(); });
  size(); go();
})();
