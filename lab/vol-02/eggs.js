// Lab Vol. 02 · small things to find. Event-driven only; no animation loops.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  // cover: the registration mark knocks the plates out of register
  const reg = $('[data-egg=reg]');
  if (reg) reg.addEventListener('click', () => {
    replay(reg, 'hit');
    if (window.proofKnock) window.proofKnock(12 * (Math.random() < .5 ? -1 : 1), 8 * (Math.random() < .5 ? -1 : 1));
  });

  // 01: a pulse runs through the test tone, block by block
  const tone = $('[data-egg=tone]');
  if (tone) {
    const bars = $('.tone', tone), out = $('.egg-out', tone);
    tone.addEventListener('click', () => {
      replay(bars, 'run'); out.textContent = 'Listening…';
      clearTimeout(tone._t); tone._t = setTimeout(() => { out.textContent = '12 / 12 blocks heard, CRC ok'; }, 12 * 70 + 420);
    });
  }

  // 02: the robot reads the notice board; every fourth read it finds the exception
  const robot = $('[data-egg=robot]');
  if (robot) {
    const sc = $('.robot-scene', robot), b1 = $('.b1', robot), b2 = $('.b2', robot), out = $('.egg-out', robot);
    let n = 0;
    robot.addEventListener('click', () => {
      n++; replay(sc, 'read');
      const rare = n % 4 === 0;
      b1.textContent = rare ? 'WRITES: OFF' : 'READ ONLY';
      b2.textContent = rare ? 'OFF BY DEFAULT' : 'MCP · 6 TOOLS';
      // keep both lines inside the board (inner width 112 of 124)
      for (const t of [b1, b2]) { t.removeAttribute('textLength'); t.removeAttribute('lengthAdjust'); if (t.getComputedTextLength() > 112) { t.setAttribute('textLength', 112); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } }
      out.textContent = rare ? 'One write tool, off by default.' : `Read ${n}×, nothing written.`;
      clearTimeout(robot._t); robot._t = setTimeout(() => sc.classList.remove('read'), 1400);
    });
  }

  // 03: swipe across the mini keyboard; S-O-F-A in order spells the word
  const kb = $('[data-egg=kb]');
  if (kb) {
    const out = $('.egg-out', kb); let path = '';
    const keys = $$('span', kb);
    const hit = k => {
      k.classList.add('lit'); clearTimeout(k._t); k._t = setTimeout(() => k.classList.remove('lit'), 140);
      const c = k.textContent.toLowerCase();
      if (path.slice(-1) !== c) path = (path + c).slice(-40);
      // a swipe passes over other keys on the way; S, O, F, A in order is enough
      if (c === 'a' && /s.*o.*f.*a$/.test(path)) {
        out.innerHTML = '<span class="ok">sofa</span> · one stroke, one word';
        for (const ch of 'sofa') { const el = keys.find(x => x.textContent.toLowerCase() === ch); el && el.classList.add('hit'); }
        setTimeout(() => keys.forEach(x => x.classList.remove('hit')), 1400); path = '';
      }
    };
    // a touch keeps reporting the key it started on, so look up the key under the finger
    const under = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && kb.contains(el) ? el.closest('.kb span') : null; };
    kb.addEventListener('pointerdown', e => { path = ''; const k = under(e); if (k) hit(k); });
    kb.addEventListener('pointermove', e => { const k = under(e); if (k) hit(k); });
    kb.addEventListener('pointerleave', () => { path = ''; });
    kb.addEventListener('pointercancel', () => { path = ''; });
    // keyboard: typing letters lights the keys in turn
    $('.kb', kb).addEventListener('keydown', e => {
      if (e.key === 'Escape') { path = ''; return; }
      if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = keys.find(x => x.textContent.toLowerCase() === e.key.toLowerCase());
      if (k) { e.preventDefault(); hit(k); }
    });
    kb.addEventListener('click', () => { if (!out.textContent) out.textContent = 'Try S, O, F, A in one sweep.'; });
  }

  // 04: irises bloom, stars twinkle
  $$('[data-egg=iris]').forEach(b => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.classList.toggle('bloom'))));
  });
  $$('[data-egg=star]').forEach(b => b.addEventListener('click', () => replay(b, 'twinkle')));
  $$('[data-egg=key]').forEach(b => b.addEventListener('click', () => replay(b, 'turning')));

  // shorts: drop a shift into the week
  const cal = $('[data-egg=cal]');
  if (cal) {
    const out = $('.egg-out', cal); let added = 0;
    cal.addEventListener('click', () => {
      const free = $$('.cal span:not(.shift)', cal);
      if (!free.length) { $$('.cal span', cal).forEach(s => s.classList.remove('shift', 'new')); added = 0; out.textContent = 'Roster cleared. Run it again.'; return; }
      const d = free[Math.floor(Math.random() * free.length)];
      d.classList.add('shift'); replay(d, 'new'); added++;
      out.textContent = `${added} added, none deleted`;
    });
  }
})();
