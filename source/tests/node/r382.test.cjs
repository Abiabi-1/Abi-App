// R382: each Mythic asteroid has its own trail drawer (draws pixels, all different), and the app calls it while the rock flies; no page errors.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [390, 1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
    const r = await p.evaluate(async () => {
      document.querySelector('#fDay').contentWindow.__r300.points = () => ({ total: 100000 }); const out = {};
      for (const id of hubR382.ids) {
        const T = hubR349.L.trail[id]; const c = document.createElement('canvas'); c.width = 200; c.height = 80; const x = c.getContext('2d'); let calls = 0;
        for (let k = 0; k < 26; k++) { const u = k / 26; T.fn(x, { x: 150 - k * 5, y: 40, t: 1000 + k * 16 }, k, u, 14, 150, 40, 1400); }
        const d = x.getImageData(0, 0, 200, 80).data; let n = 0, h = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) { n++; h = (h * 31 + (i >> 2) + d[i - 1]) >>> 0; }
        const orig = T.fn; T.fn = function () { calls++; return orig.apply(this, arguments); };
        hubR312.grant(id); hubR312.equip(id); const t0 = performance.now(); for (let i = 0; i < 8; i++) { hubR349.feedAst({ x: 20 + i * 40, y: 300, S: 1, op: 1 }); hubR349.frame(t0 + i * 16); } T.fn = orig; out[id] = { n, h, calls };
      }
      return out; });
    const ids = Object.keys(r);
    ok(ids.length === 5, w + 'px: 5 Mythic trails registered', ids);
    ok(ids.every(i => r[i].n > 25), w + 'px: each trail draws pixels', r);
    ok(new Set(ids.map(i => r[i].h)).size === ids.length, w + 'px: the five trails differ');
    ok(ids.every(i => r[i].calls > 0), w + 'px: the app calls each trail while the rock flies', ids.map(i => i + ':' + r[i].calls));
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 2)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
