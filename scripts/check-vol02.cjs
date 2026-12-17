// Optional browser QA for Lab Vol. 02 (/lab/vol-02/); the static site itself has no Node dependencies.
// PLAYWRIGHT_MODULE may point to an existing Playwright installation, BROWSER_EXECUTABLE to a Chromium build.
// Serve the repository first (python3 server.py), then: node scripts/check-vol02.cjs
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const out = process.env.LAB_QA_OUTPUT || path.join(require('node:os').tmpdir(), 'vol02-qa');
const base = (process.env.LAB_BASE_URL || 'http://127.0.0.1:8001') + '/lab/vol-02/';
const PAGES = ['', '01-reverie.html', '02-job-board.html', '03-swipeboard.html', '04-recall.html', 'shorts.html'];
fs.mkdirSync(out, {recursive:true});
let browser;
const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

(async () => {
browser = await chromium.launch({headless:true, executablePath:process.env.BROWSER_EXECUTABLE || undefined});

// 1. Every page at six widths: no errors, no failed requests, no sideways scroll,
//    and nothing hung in the margin column (pull quotes, wide figures, head art) covers its numbers, figure or egg.
for (const width of [1440, 1280, 1024, 834, 700, 390]) {
  const ctx = await browser.newContext({viewport:{width, height:900}, deviceScaleFactor:width === 390 ? 2 : 1});
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // only the site's own requests count: on skywingjam.com, Cloudflare adds its own analytics beacon
  const own = u => u.startsWith(new URL(base).origin);
  page.on('requestfailed', r => { if (own(r.url())) errors.push('request failed: ' + r.url()); });
  page.on('response', r => { if (r.status() >= 400 && own(r.url())) errors.push(r.status() + ' ' + r.url()); });
  for (const p of PAGES) {
    await page.goto(base + p, {waitUntil:'networkidle'});
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } scrollTo(0, 0); });
    const info = await page.evaluate(() => {
      const R = s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return {left:r.left, right:r.right, top:r.top + scrollY, bottom:r.bottom + scrollY}; });
      return {overflow:document.documentElement.scrollWidth - innerWidth, hung:[...R('.pull'), ...R('.chart'), ...R('.head-art')],
              rail:[...R('.facts'), ...R('.fig'), ...R('.egg-slot')], fonts:document.fonts.check('16px "TikTok Sans"'),
              broken:[...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src)};
    });
    assert.equal(info.overflow, 0, `${p || 'index'} @${width}: sideways scroll`);
    assert.ok(info.fonts, `${p || 'index'} @${width}: TikTok Sans not loaded`);
    assert.deepEqual(info.broken, [], `${p || 'index'} @${width}: images`);
    for (const h of info.hung) for (const r of info.rail) assert.ok(!overlap(h, r), `${p || 'index'} @${width}: overlap in the margin column`);
    if ([1440, 390].includes(width)) await page.screenshot({path:path.join(out, `${p.replace('.html', '') || 'index'}-${width}.png`), fullPage:true});
  }
  assert.deepEqual(errors, [], `errors @${width}`);
  await ctx.close();
}
console.log('layout: 6 pages × 6 widths ok');

// 2. Eggs at desktop width: placement at the foot of the margin column, and each one answers.
{
  const ctx = await browser.newContext({viewport:{width:1440, height:900}});
  const page = await ctx.newPage();
  const foot = () => page.evaluate(() => { const s = document.querySelector('.egg-slot').getBoundingClientRect(), p = document.querySelector('.prose').getBoundingClientRect(); return Math.round(s.bottom - p.bottom); });
  await page.goto(base); await page.waitForTimeout(2500);
  await page.click('[data-egg=reg]'); await page.waitForTimeout(150);
  assert.equal(await page.textContent('[data-proof-badge]'), 'Out of register');
  await page.waitForTimeout(4000);
  assert.equal(await page.textContent('[data-proof-badge]'), 'In register');
  await page.goto(base + '01-reverie.html'); assert.equal(await foot(), 0, '01 egg at the foot');
  await page.click('[data-egg=tone]'); await page.waitForTimeout(1500);
  assert.equal(await page.textContent('[data-egg=tone] .egg-out'), '12 / 12 blocks heard, CRC ok');
  await page.goto(base + '02-job-board.html'); assert.equal(await foot(), 0, '02 egg at the foot');
  for (let i = 0; i < 4; i++) await page.click('[data-egg=robot]');
  assert.equal(await page.textContent('[data-egg=robot] .egg-out'), 'One write tool, off by default.');
  await page.goto(base + '03-swipeboard.html'); assert.equal(await foot(), 0, '03 egg at the foot');
  const key = async c => { const b = await page.locator(`[data-egg=kb] span:text-is("${c}")`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  await page.locator('[data-egg=kb]').scrollIntoViewIfNeeded();
  const [s, o, f, a] = [await key('S'), await key('O'), await key('F'), await key('A')];
  await page.mouse.move(...s); await page.mouse.down();
  for (const pt of [o, f, a]) await page.mouse.move(...pt, {steps:12});
  await page.mouse.up();
  assert.match(await page.textContent('[data-egg=kb] .egg-out'), /^sofa/);
  await page.goto(base + '04-recall.html'); assert.equal(await foot(), 0, '04 egg at the foot');
  await page.click('[data-egg=iris] >> nth=0');
  assert.equal(await page.getAttribute('[data-egg=iris] >> nth=0', 'aria-pressed'), 'true');
  await page.goto(base + 'shorts.html');
  await page.click('[data-egg=cal]'); await page.click('[data-egg=cal]');
  assert.equal(await page.textContent('[data-egg=cal] .egg-out'), '2 added, none deleted');
  assert.equal(await page.getAttribute('.turn a >> nth=1', 'href'), './');
  await page.goto(base + '01-reverie.html');
  assert.equal(await page.getAttribute('.turn a >> nth=0', 'href'), './#contents');
  await ctx.close();
}
console.log('eggs: ok');

// 3. The keyboard egg by touch (a touch keeps reporting the key it started on) and by keyboard.
{
  const ctx = await browser.newContext({viewport:{width:390, height:844}, deviceScaleFactor:2, hasTouch:true, isMobile:true});
  const page = await ctx.newPage(); await page.goto(base + '03-swipeboard.html', {waitUntil:'networkidle'});
  await page.locator('[data-egg=kb] .kb').scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  const key = async c => { const b = await page.locator(`[data-egg=kb] span:text-is("${c}")`).boundingBox(); return {x:b.x + b.width / 2, y:b.y + b.height / 2}; };
  const pts = [await key('S'), await key('O'), await key('F'), await key('A')];
  const cdp = await ctx.newCDPSession(page); const before = await page.evaluate(() => scrollY);
  await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[pts[0]]});
  for (let i = 1; i < pts.length; i++) for (let t = 1; t <= 12; t++) await cdp.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[{x:pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t / 12, y:pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t / 12}]});
  await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]}); await page.waitForTimeout(200);
  assert.match(await page.textContent('[data-egg=kb] .egg-out'), /^sofa/, 'touch swipe spells sofa');
  assert.equal(await page.evaluate(() => scrollY), before, 'page does not scroll during the swipe');
  await ctx.close();
  const ctx2 = await browser.newContext({viewport:{width:1440, height:900}});
  const page2 = await ctx2.newPage(); await page2.goto(base + '03-swipeboard.html');
  let reached = false;
  for (let i = 0; i < 25 && !reached; i++) { await page2.keyboard.press('Tab'); reached = await page2.evaluate(() => document.activeElement.classList.contains('kb')); }
  assert.ok(reached, 'keyboard pad reachable with Tab');
  await page2.keyboard.type('sofa');
  assert.match(await page2.textContent('[data-egg=kb] .egg-out'), /^sofa/, 'typing spells sofa');
  await page2.emulateMedia({reducedMotion:'reduce'}); await page2.goto(base + 'shorts.html');
  await page2.click('[data-egg=cal]');
  assert.equal(await page2.evaluate(() => document.getAnimations().length), 0, 'no animation with reduced motion');
  await ctx2.close();
}
console.log('keyboard egg, touch and reduced motion: ok');
console.log('screenshots:', out);
await browser.close();
})().catch(async e => { console.error(e); if (browser) await browser.close(); process.exit(1); });
