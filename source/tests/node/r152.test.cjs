// Round 152: the opening screen is the Day End moon on black; it fills with real loading steps and stays until the app has started.
// Usage: node r152.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  // 1. slow scripts: the moon must stay on screen and animate until the app has started
  const ctx = await H.context(b, { loader: true }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.route(/app-\d+\.[a-f0-9]+\.js/, async r => { await new Promise(x => setTimeout(x, 3500)); r.fallback(); });
  await p.goto('http://legacy.local/index.html');
  await p.waitForTimeout(1500);
  const s1 = await p.evaluate(() => { const d = document.documentElement, a = getComputedStyle(d, '::after'); return { ready: d.classList.contains('r128-ready'), anim: a.animationName, w: a.width, ran: !!window.__r151Ran }; });
  const ph1 = await p.evaluate(() => +getComputedStyle(document.documentElement).getPropertyValue('--r152p'));
  await p.screenshot({ path: '/tmp/r152_early.png' });
  check('moon fills with real steps (phase above start, below full)', ph1 > 0.1 && ph1 < 0.95, ph1);
  check('moon is shown and animating while the app is still loading', !s1.ready && /r152pu/.test(s1.anim) && parseFloat(s1.w) >= 150 && !s1.ran, JSON.stringify(s1));
  await p.waitForTimeout(1500);
  const s2 = await p.evaluate(() => ({ ready: document.documentElement.classList.contains('r128-ready') }));
  await p.screenshot({ path: '/tmp/r152_mid.png' });
  check('it is still there at 3 s (old splash left after 2.2 s)', !s2.ready, JSON.stringify(s2));
  await p.waitForFunction(() => document.documentElement.classList.contains('r128-ready'), null, { timeout: 40000 }).catch(() => {});
  const s3 = await p.evaluate(() => ({ ready: document.documentElement.classList.contains('r128-ready'), ran: !!window.__r151Ran, hub: typeof window.hubDeals }));
  check('it lifts after the app has started', s3.ready && s3.ran && s3.hub === 'object', JSON.stringify(s3));
  await p.waitForTimeout(600);
  const op = await p.evaluate(() => getComputedStyle(document.documentElement, '::after').opacity);
  check('the moon is gone afterwards (opacity 0)', op === '0', op);
  check('no page errors', !errs.length, errs.join(' | '));
  await ctx.close();
  // 2. reduce motion: still moon, no animation
  const c2 = await H.context(b, { loader: true }); const q = await c2.newPage(); await q.emulateMedia({ reducedMotion: 'reduce' });
  await q.route(/app-\d+\.[a-f0-9]+\.js/, async r => { await new Promise(x => setTimeout(x, 2500)); r.fallback(); });
  await q.goto('http://legacy.local/index.html'); await q.waitForTimeout(1200);
  const rm = await q.evaluate(() => { const d = document.documentElement; return { ready: d.classList.contains('r128-ready'), anim: getComputedStyle(d, '::after').animationName }; });
  check('reduce motion: a still moon, no animation', !rm.ready && rm.anim === 'none', JSON.stringify(rm));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
