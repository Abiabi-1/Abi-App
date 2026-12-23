// R405e: shop asteroid light direction
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vw of [1366, 390]) {
    const ctx = await H.context(b, { viewport: { width: vw, height: vw > 500 ? 900 : 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const P = hubR405l, c = document.createElement('canvas'); c.width = 200; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#c8c8c8'; x.fillRect(0, 0, 200, 200);
      const ok1 = P.shade(x, 100, 100, 50, 1, 0, 1); const d = (px, py) => x.getImageData(px, py, 1, 1).data[0];
      const lit = d(140, 100), dark = d(60, 100), out = d(190, 100), bad = P.shade(x, 100, 100, 1, 1, 0, 1), nan = P.shade(x, 100, 100, 50, NaN, 0, 1);
      const x2 = document.createElement('canvas').getContext('2d'); P.shade(x2, 100, 100, 50, 0, -1, 1);
      return { ok1, lit, dark, out, bad, nan };
    });
    ok(r.ok1 && r.dark < r.lit - 40 && r.out === 200, vw + ' far side darker than the side towards the light; outside untouched', r);
    ok(r.bad === false && r.nan === false, vw + ' tiny radius and bad vector draw nothing', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
