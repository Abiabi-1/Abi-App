// R441: a short stutter never switches the 3D looks off; a look with its own tiers keeps them on every phone. node r441.test.cjs <deploy>
process.env.LEGACY_DIST = process.argv[2]; const H = require('./_h.cjs');
(async () => {
  let bad = 0; const ck = (n, v, x) => { console.log((v ? 'ok   ' : 'FAIL ') + n + (v ? '' : ' :: ' + JSON.stringify(x))); if (!v) bad++; };
  const b = await H.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async (init) => { const c = await H.context(b, { viewport: { width: 390, height: 844 } }), p = await c.newPage(), er = []; p.on('pageerror', e => er.push(e.message)); await p.addInitScript(init); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000); await p.evaluate(() => { const s = hubR312.shop(); s.own.sr_world = { t: 1 }; s.us = s.us || {}; s.us.sr_world = 5; s.st = s.st || {}; s.st.sr_world = 5; s.eq.ast = 'sr_world'; hubR312.shopSave(s); try { localStorage.setItem('hub_r424_seen', '{"sr_world":1}'); } catch (e) {} }); await p.waitForTimeout(1200); return { c, p, er }; };
  // the guard, fed with made-up frame times
  { const { c, p } = await open(() => { window.__r437soft = 1; });
    const r = await p.evaluate(() => {
      hubGL.ready('sr_world'); window.__r437soft = 0; window.requestAnimationFrame = () => 0; const M = hubMotion, G = hubGL, out = {}; let n = performance.now() + 5000;
      const run = (sec, gap) => { const e = n + sec * 1000; while (n < e) { n += gap; M.sample(n); } };
      const draw = () => { const x = document.createElement('canvas').getContext('2d'); const pn = performance.now; performance.now = () => n; G.drawOn(x, 'sr_world', 20, 20, 15, 1, {}, 'ast', 5, 1); performance.now = pn; };
      const play = (sec, gap) => { for (let i = 0; i < sec; i++) { run(1, gap); draw(); } };
      play(6, 80); play(15, 16); out.afterStutter = !!G.slow; play(40, 90); out.afterLong = !!G.slow; play(70, 16); out.later = !!G.slow; return out; });
    ck('a short stutter does not switch 3D off', r.afterStutter === false, r); ck('a phone that stays slow does switch it off', r.afterLong === true, r); ck('it is tried again when the phone is smooth', r.later === false, r); await c.close(); }
  // no 3D at all, and lighter mode: new picture + own tiers, never the old ones
  for (const [n, init] of [['no 3D', () => {}], ['lighter mode', () => { window.__r348lean = 1; }]]) { const { c, p, er } = await open(init);
    const r = await p.evaluate(async () => { const w = ms => new Promise(f => setTimeout(f, ms)); const own = !!hubR354.own(), x = document.createElement('canvas').getContext('2d'); let ok = false; for (let i = 0; i < 20 && !ok; i++) { ok = hubGL.drawOn(x, 'sr_world', 60, 60, 20, 1, { T: 8 }, 'ast', 5, 1); await w(150); }
      const pic = T => { const c = document.createElement('canvas'); c.width = c.height = 200; const y = c.getContext('2d'); for (let k = 0; k < 60; k++) { const pn = performance.now, n = pn.call(performance) + k * 90; performance.now = () => n; y.clearRect(0, 0, 200, 200); hubGL.drawOn(y, 'sr_world', 100, 100, 44, 3.3, { T, lvx: 0, lvy: 1 }, 'ast', 1, 1); performance.now = pn; } return y.getImageData(0, 0, 200, 200).data; };
      const seen = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(T => { if (T === 6) for (let i = 0; i < 1; i++) hubR354.inst({ lvx: 0 }).S.push({ x: 0, y: 0, t0: performance.now() + 4900, a: 1 }); return pic(T); });
      const dif = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40; return s; };
      const px = seen.map((d, i) => i ? dif(d, seen[i - 1]) : 0);
      return { own, on: hubGL.on(), ok, px }; });
    ck(n + ': own tiers', r.own && !r.on, r); ck(n + ': new picture', r.ok, r); ck(n + ': every tier adds something you can see', r.px.slice(1).every(v => v > 20), r); ck(n + ': no page errors', !er.length, er); await c.close(); }
  await b.close(); console.log(bad ? 'FAILS ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
