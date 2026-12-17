// Lab Vol. 02 · the only moving part: the cover's two plates.
// Pointer movement over the cover knocks them out of register; when it stops they settle.
// The loop stops once they are in register or the cover leaves the screen.
(() => {
  const hero = document.querySelector('[data-proof]');
  if (!hero) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pink = [...hero.querySelectorAll('[data-plate=pink]')];
  const blue = [...hero.querySelectorAll('[data-plate=blue]')];
  const badge = document.querySelector('[data-proof-badge]');
  const reading = document.querySelector('[data-proof-reading]');
  let target = { x: reduce ? 0 : 9, y: reduce ? 0 : -5 }, cur = { ...target };
  let last = performance.now() - 300, running = false, visible = true;
  const mm = v => (v >= 0 ? '+' : '−') + Math.abs(v * .26).toFixed(1);

  function paint() {
    const p = `translate3d(${(-cur.x / 2).toFixed(2)}px,${(-cur.y / 2).toFixed(2)}px,0)`;
    const b = `translate3d(${(cur.x / 2).toFixed(2)}px,${(cur.y / 2).toFixed(2)}px,0)`;
    for (const el of pink) el.style.transform = p;
    for (const el of blue) el.style.transform = b;
    const ok = Math.hypot(cur.x, cur.y) < .35;
    if (reading) reading.textContent = `ΔX ${mm(cur.x)} mm · ΔY ${mm(cur.y)} mm`;
    if (badge) { badge.textContent = ok ? 'In register' : 'Out of register'; badge.classList.toggle('ok', ok); }
  }
  function tick(now) {
    if (now - last > 700) { target.x *= .88; target.y *= .88; }
    cur.x += (target.x - cur.x) * .14; cur.y += (target.y - cur.y) * .14;
    if (Math.hypot(cur.x, cur.y) < .05 && Math.hypot(target.x, target.y) < .05) {
      cur = { x: 0, y: 0 }; target = { x: 0, y: 0 }; paint(); running = false; return;
    }
    paint();
    if (visible) requestAnimationFrame(tick); else running = false;
  }
  function start() { if (!running && visible) { running = true; requestAnimationFrame(tick); } }
  hero.addEventListener('pointermove', e => {
    if (reduce) return;
    target.x = Math.max(-14, Math.min(14, target.x + (e.movementX || 0) * .22));
    target.y = Math.max(-10, Math.min(10, target.y + (e.movementY || 0) * .22));
    last = performance.now(); start();
  }, { passive: true });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); }).observe(hero);
  window.proofKnock = (dx, dy) => { if (reduce) return; target.x = Math.max(-14, Math.min(14, dx)); target.y = Math.max(-10, Math.min(10, dy)); last = performance.now(); start(); };
  paint(); start();
})();
