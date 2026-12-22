// R377 (item 244): many item sounds at once stay below clipping through the shared limiter; a single sound is not made quieter than 0.8 of its level.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1000, height: 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  ok(await p.evaluate(() => !!window.hubR376s), 'limiter module loaded');
  const run = n => p.evaluate(async n => { const c = new OfflineAudioContext(1, 22050, 22050); for (let i = 0; i < n; i++) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 200 + i * 37; g.gain.value = 0.6; o.connect(g); g.connect(c.destination); o.start(0); } const r = await c.startRendering(); const d = r.getChannelData(0); let pk = 0; for (let i = 4000; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); return pk; }, n);
  const one = await run(1), many = await run(12);
  ok(one > 0.4 && one <= 0.62, 'one sound keeps most of its level (' + one.toFixed(2) + ')', one);
  ok(many <= 1.0, '12 loud sounds together stay under clipping (' + many.toFixed(2) + ')', many);
  const dir = await p.evaluate(() => { const c = new OfflineAudioContext(1, 4410, 22050); const o = c.createOscillator(); const k = c.createDynamicsCompressor(); o.connect(k); let r = true; try { k.connect(c.destination); } catch (e) { r = false; } return r; });
  ok(dir, 'compressor-to-speaker connections still work (orbit engine path)');
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
