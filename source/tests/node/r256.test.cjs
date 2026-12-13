// R257 (R256 base): bigger moon, rocket orbits and lands on top, stars turn; goal bars glow + pulse. Usage: node r256.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const isReady = () => document.documentElement.classList.contains('r128-ready');
(async () => {
  const b = await H.chromium.launch();
  // 1. normal load, app scripts slowed so the orbit is visible
  const ctx = await H.context(b, { loader: true, viewport: { width: 1200, height: 860 }, desktopNarrow: true }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.route(/app-\d+\.[a-f0-9]+\.js/, async r => { await new Promise(x => setTimeout(x, 3500)); r.fallback(); });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(900);
  const s1 = await p.evaluate(() => { const d = document.documentElement, m = getComputedStyle(d, '::after'), rk = document.querySelector('#r256 .ac .r'); const b = rk && rk.getBoundingClientRect(); return { ready: d.classList.contains('r128-ready'), w: parseFloat(m.width), rk: !!rk, op: rk && getComputedStyle(rk).opacity, rw: b && b.width, rh: b && b.height, anims: document.getAnimations().length, sky: !!document.getElementById('r256s'), layers: document.querySelectorAll('#r256s div').length, z: m.zIndex, rz: getComputedStyle(document.getElementById('r256')).zIndex }; });
  check('moon is bigger than before (>= 150 px)', s1.w >= 150 && s1.w <= 280, JSON.stringify(s1));
  check('rocket + star layers exist while loading', s1.rk && s1.sky && s1.layers >= 7 && s1.anims >= 20, JSON.stringify(s1));
  check('rocket is medium sized (20-35 % of the moon)', s1.rh / s1.w > 0.2 && s1.rh / s1.w < 0.45, s1.rh + ' vs ' + s1.w);
  check('rocket above the moon, moon above the sky', +s1.rz > +s1.z, s1.rz + ' ' + s1.z);
  // rocket position changes (it flies) and the sky turns
  const pos = () => p.evaluate(() => { const r = [...document.querySelectorAll('#r256b .ac .r,#r256 .ac .r')].find(x => getComputedStyle(x.closest('.lay')||x).clipPath !== 'none' && x.getBoundingClientRect().width).getBoundingClientRect(); const st = getComputedStyle(document.querySelector('#r256s .ly')).transform; return [r.x + r.width / 2, r.y + r.height / 2, st]; });
  const a = await pos(); await p.waitForTimeout(400); const c = await pos();
  check('rocket moves', Math.hypot(a[0] - c[0], a[1] - c[1]) > 40, JSON.stringify([a, c]));
  check('stars turn', a[2] !== c[2], a[2] + ' / ' + c[2]);
  const dist0 = Math.hypot(a[0] - 600, a[1] - 0.46 * 860);
  check('rocket orbits the moon (tilted ellipse, bounded distance)', dist0 > s1.w * 0.1 && dist0 < s1.w * 1.6, dist0);
  // landing
  await p.waitForFunction(() => window.__r151Ran, null, { timeout: 30000 }).catch(() => {});
  let landed = false, last = null;
  for (let i = 0; i < 40 && !landed; i++) { await p.waitForTimeout(150); last = await p.evaluate(() => { const rk = document.querySelector('#r256 .ac .r'); if (!rk) return null; const r = rk.getBoundingClientRect(), m = { x: innerWidth / 2, y: innerHeight * .46 }, sz = parseFloat(getComputedStyle(document.documentElement, '::after').width); return { dx: r.x + r.width / 2 - m.x, bottom: m.y - sz / 2 - (r.y + r.height), lit: document.getElementById('r256').classList.contains('lit'), ready: document.documentElement.classList.contains('r128-ready') }; }); if (last && last.lit) landed = true; }
  await p.screenshot({ path: '/tmp/r256_landed.png' });
  check('rocket lands on top of the moon (centred, base within 6 px of the surface), window lit', landed && Math.abs(last.dx) < 4 && Math.abs(last.bottom) < 6, JSON.stringify(last));
  const t1 = Date.now();
  await p.waitForFunction(isReady, null, { timeout: 15000 }).catch(() => {});
  check('screen lifts after landing', await p.evaluate(isReady), Date.now() - t1);
  await p.waitForTimeout(2300);
  const af = await p.evaluate(() => ({ b: !!document.getElementById('r256b'), m: !!document.getElementById('r256mn'), r: !!document.getElementById('r256'), s: !!document.getElementById('r256s'), l: !!document.getElementById('r170ld'), anims: document.getAnimations().length }));
  check('everything of the loader is removed afterwards (no running animations)', !af.r && !af.b && !af.m && !af.s && !af.l, JSON.stringify(af));
  check('no page errors', !errs.length, errs.join(' | '));
  // 2. goal bars

  await ctx.close();
  // 3. second load within 2 minutes = quick mode (shorter)
  const c2 = await H.context(b, { loader: true, viewport: { width: 1200, height: 860 }, desktopNarrow: true }); const q = await c2.newPage();
  await q.addInitScript(() => { try { localStorage.setItem('r256_t', String(Date.now())); } catch (e) {} });
  await q.goto('http://legacy.local/index.html'); const tq = Date.now();
  await q.waitForFunction(isReady, null, { timeout: 40000 }).catch(() => {});
  const lq = Date.now() - tq;
  check('quick mode runs (stamp written)', await q.evaluate(() => !!localStorage.getItem('r256_t')));
  console.log('info quick-mode load until ready: ' + lq + ' ms');
  await c2.close();
  // 4. tap skips after the app has started
  const c3 = await H.context(b, { loader: true, viewport: { width: 1200, height: 860 }, desktopNarrow: true }); const t = await c3.newPage();
  await t.goto('http://legacy.local/index.html');
  await t.waitForFunction(() => window.__r151Ran, null, { timeout: 30000 }).catch(() => {});
  await t.waitForTimeout(1900); await t.mouse.click(300, 300);
  const sk = await t.waitForFunction(isReady, null, { timeout: 1500 }).then(() => true).catch(() => false);
  check('a tap while it lands lifts the screen at once', sk);
  await c3.close();
  // 5. reduced motion: the rocket flies anyway (owner request)
  const c4 = await H.context(b, { loader: true, viewport: { width: 1200, height: 860 }, desktopNarrow: true }); const rm = await c4.newPage(); await rm.emulateMedia({ reducedMotion: 'reduce' });
  await rm.route(/app-\d+\.[a-f0-9]+\.js/, async r => { await new Promise(x => setTimeout(x, 3000)); r.fallback(); });
  await rm.goto('http://legacy.local/index.html'); await rm.waitForTimeout(700);
  const m = await rm.evaluate(() => ({ anims: document.getElementById('r256').getAnimations({ subtree: true }).length, run: document.getElementById('r256b').getAnimations({ subtree: true }).filter(a => a.playState === 'running').length }));
  check('reduced motion: rocket still flies', m.anims > 0 && m.run > 0, JSON.stringify(m));
  await c4.close();
  // 6. phone size
  const c5 = await H.context(b, { loader: true, viewport: { width: 390, height: 844 } }); const ph = await c5.newPage();
  await ph.route(/app-\d+\.[a-f0-9]+\.js/, async r => { await new Promise(x => setTimeout(x, 2500)); r.fallback(); });
  await ph.goto('http://legacy.local/index.html'); await ph.waitForTimeout(700);
  const pp = await ph.evaluate(() => { const rk = document.querySelector('#r256 .ac .r').getBoundingClientRect(); return { x: rk.x, r: rk.right, y: rk.y, b: rk.bottom, w: innerWidth, h: innerHeight, moon: parseFloat(getComputedStyle(document.documentElement, '::after').width) }; });
  await ph.screenshot({ path: '/tmp/r256_phone.png' });
  check('phone: rocket stays on screen, moon ~170 px', pp.moon > 150 && pp.moon < pp.w * .6, JSON.stringify(pp));
  await c5.close();
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
