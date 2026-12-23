// R404i: piece marks
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const A = hubR404c, px = (fn) => { const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const x = cv.getContext('2d'); const n = fn(x); const d = x.getImageData(0, 0, cv.width, cv.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) c++; return { n, c }; };
      const P = [{ x: 100, y: 100, r: 8, gen: 0 }, { x: 180, y: 120, r: 8, gen: 0 }, { x: 600, y: 600, r: 4, gen: 1 }], a = { x: 300, y: 300 };
      const all = px(x => A.marks(x, P, a, { a1: 1, a2: 1, a3: 3 })), low = px(x => A.marks(x, P, a, { a1: 1, a2: 0, a3: 1 })), none = px(x => A.marks(x, [], a, { a1: 1, a2: 1, a3: 3 }));
      A.off = true; const off = px(x => A.marks(x, P, a, { a1: 1, a2: 1, a3: 3 })).c; A.off = false;
      return { all, low, none, off, ex: typeof hubR312sk.pieces };
    });
    ok(r.all.n === 4 && r.low.n === 2 && r.none.n === 0, vp.width + ' original ring, piece rings, chain link follow the levels', r);
    ok(r.off === 0 && r.ex === 'function', vp.width + ' off flag draws nothing; export exists', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
