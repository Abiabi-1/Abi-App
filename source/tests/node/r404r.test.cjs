// R404h: rocket marks (dock, flag, missiles, wingmen)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const A = hubR404r, px = (fn) => { const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const x = cv.getContext('2d'); const n = fn(x); const d = x.getImageData(0, 0, cv.width, cv.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) c++; return { n, c }; };
      const now = 5000, d = { x: 200, y: 200, until: now + 12000 }, dh = { x: 200, y: 200, until: now + 3000 };
      const full = px(x => A.dock(x, d, { x: 400, y: 300 }, now)), half = px(x => A.dock(x, dh, null, now)), fl = px(x => A.flag(x, { x: 100, y: 100, a: -2 }, now));
      const bodies = [{ k: 'm', tx: 300, ty: 300 }, { k: 'm', tx: 301, ty: 301 }, { k: 'm', tx: 500, ty: 200 }, { k: 'w', x0: 50, y0: 50, tx: 300, ty: 300 }, { k: 'x' }];
      const bd = px(x => A.bodies(x, bodies));
      A.off = true; const off = px(x => A.dock(x, d, null, now)).c + px(x => A.bodies(x, bodies)).c; A.off = false;
      return { full, half, fl, bd, off, ex: [typeof hubR312rk.flagAt, typeof hubR312rk.bodies] };
    });
    ok(r.full.n === 2 && r.full.c > r.half.c && r.half.n === 1, vp.width + ' dock arc shrinks with time; line to the moon when known', r);
    ok(r.fl.n === 1 && r.fl.c > 30, vp.width + ' flag base ring + direction tick', r.fl);
    ok(r.bd.n === 3, vp.width + ' one crosshair per distinct missile target + a wingmen line', r.bd);
    ok(r.off === 0 && r.ex[0] === 'function' && r.ex[1] === 'function', vp.width + ' off flag draws nothing; exports exist', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
