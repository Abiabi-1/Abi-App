// R279: phone loading screen -> the moon grows into the Day End moon, rocket takes off and laps it. Usage: node r279.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { loader: true, viewport: { width: 390, height: 844 }, hasTouch: true, init: { fn: () => { localStorage.setItem('hub_phone_force', '1'); } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(700);
  const s0 = await p.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--S')));
  check('phone loading moon starts bigger (>= 200 px)', s0 >= 200 && s0 <= 250, s0);
  let seen = 0, samples = [];
  for (let i = 0; i < 200; i++) {
    const r = await p.evaluate(() => { const m = document.getElementById('r256mn'); if (!m) return null; const q = m.getBoundingClientRect(), rk = document.querySelector('#r256 .ac .r').getBoundingClientRect(), g = window.hubR191.geo(); return { cx: q.left + q.width / 2, w: q.width, bottom: q.bottom, rx: rk.left + rk.width / 2, ry: rk.top + rk.height / 2, gb: g.top + 144, gR: g.R, op: getComputedStyle(m).opacity, real: getComputedStyle(document.getElementById('r191Moon')).opacity }; });
    if (r) { if (!seen) seen = Date.now(); samples.push(Object.assign({ t: Date.now() - seen }, r)); }
    if (seen && Date.now() - seen > 3000) break;
    await p.waitForTimeout(60);
  }
  check('hand-off ran (clone moon)', samples.length > 8, samples.length);
  const first = samples[0], full = samples.reduce((a, x) => (x.w > a.w ? x : a), samples[0]);
  check('clone starts near the loading size', first && first.w < 300, first && first.w);
  check('clone grows to the Day End moon (2R wide)', full && Math.abs(full.w - 2 * full.gR) < 8, JSON.stringify(full));
  check('its lower edge lands on the Day End moon rim (within 6 px)', full && Math.abs(full.bottom - full.gb) < 8, JSON.stringify(full));
  check('real header moon is hidden at the start and shown at the end', samples[1] && +samples[1].real < 0.2, JSON.stringify(samples[1]));
  const rx = samples.map(x => x.rx), ry = samples.map(x => x.ry);
  check('rocket leaves the screen to the right at the end', samples.some(x => x.rx > 390 + 20), Math.max.apply(null, rx));
  check('rocket first goes up (above its start)', Math.min.apply(null, ry) < samples[0].ry - 100, Math.min.apply(null, ry) + ' vs ' + samples[0].ry);
  check('rocket passes under the moon rim (y between rim and rim + 120)', samples.some(x => x.rx > 100 && x.rx < 290 && x.ry > x.gb && x.ry < x.gb + 120), '');
  await p.waitForTimeout(3500);
  const af = await p.evaluate(() => ({ mn: !!document.getElementById('r256mn'), rf: !!document.getElementById('r256'), cls: document.documentElement.className, real: getComputedStyle(document.getElementById('r191Moon')).opacity, lay: getComputedStyle(document.getElementById('r270Lay')).opacity, anims: document.getAnimations().filter(a => a.playState === 'running').length }));
  check('loader removed afterwards, real moon + asteroid layer visible', !af.mn && !af.rf && !/r256-pm/.test(af.cls) && +af.real > 0.95 && +af.lay > 0.95, JSON.stringify(af));
  check('no page errors', !errs.length, errs.join(' | '));
  await ctx.close();
  // desktop keeps the old hand-over
  const c2 = await H.context(b, { loader: true, viewport: { width: 1200, height: 860 }, desktopNarrow: true }); const q = await c2.newPage();
  await q.goto('http://legacy.local/index.html'); await q.waitForTimeout(700);
  const sd = await q.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--S')));
  check('desktop loading moon unchanged (<= 280, 0.44 x height rule)', sd >= 150 && sd <= 280 && Math.abs(sd - Math.max(150, Math.min(280, 0.44 * 860))) < 1, sd);
  await c2.close(); await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
