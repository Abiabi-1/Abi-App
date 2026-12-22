// R404f: boost timing marker
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const A = hubR404b, px = (fn) => { const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const x = cv.getContext('2d'); const n = fn(x); const d = x.getImageData(0, 0, cv.width, cv.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) c++; return { n, c }; };
      const m = { x: 300, y: 300, R: 60 }, full = px(x => A.draw(x, m, 3200)), half = px(x => A.draw(x, m, 1600)), none = px(x => A.draw(x, m, 0));
      A.off = true; const off = px(x => A.draw(x, m, 3000)).c; A.off = false;
      return { full, half, none, off, left0: hubR312fx.boostLeft() };
    });
    ok(r.full.c > r.half.c && r.half.c > 0 && r.none.c === 0, vp.width + ' arc shrinks with the time left and is gone at 0', r);
    ok(r.off === 0 && r.left0 === 0, vp.width + ' off flag draws nothing; window closed at rest', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
