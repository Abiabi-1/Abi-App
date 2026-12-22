// R404c: gravity touch / magnet field marks
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const A = hubR404p, px = (fn) => { const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const x = cv.getContext('2d'); const n = fn(x); const d = x.getImageData(0, 0, cv.width, cv.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) c++; return { n, c }; };
      const b = { mode: 'fly', x: 180, y: 220 }, P = { x: 200, y: 200, held: true, alt: false };
      const g1 = px(x => A.draw(x, P, b, 1, 0, 0)), g2 = px(x => A.draw(x, P, b, 2, 0, 0)), far = px(x => A.draw(x, P, { mode: 'fly', x: 900, y: 700 }, 3, 0, 0));
      const none = px(x => A.draw(x, { x: 200, y: 200, held: false, alt: false }, b, 3, 3, 0));
      const mg = px(x => A.draw(x, { x: 200, y: 200, held: false, alt: true }, b, 0, 3, 0)), mg1 = px(x => A.draw(x, { x: 200, y: 200, held: false, alt: true }, b, 0, 1, 0));
      A.off = true; const off = px(x => A.draw(x, P, b, 3, 0, 0)).c; A.off = false;
      return { g1, g2, far, none, mg, mg1, off };
    });
    ok(r.g1.n === 2 && r.g2.n === 3, vp.width + ' reach ring + line to asteroid; level II adds the push arrow', r);
    ok(r.far.n === 1, vp.width + ' asteroid outside reach: ring only', r.far);
    ok(r.none.n === 0 && r.none.c === 0, vp.width + ' nothing drawn while not holding', r.none);
    ok(r.mg.n === 4 && r.mg.c > r.mg1.c, vp.width + ' magnet III adds swirl + release arrow', { mg: r.mg, mg1: r.mg1 });
    ok(r.off === 0, vp.width + ' off flag draws nothing');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
