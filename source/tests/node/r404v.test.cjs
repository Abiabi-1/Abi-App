// R404p: gravity field shape
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = hubR404gs, U = hubR312u, out = {}, om = U.moon; U.moon = () => ({ x: 500, y: 100, R: 80 }); G.set('round');
    out.round = G.dist(-50, 0, 50, 100, 400, 3);                       // asteroid 50 px left of... offset from finger
    G.set('long'); const along = G.dist(80, -60, 100, 100, 400, 3), across = G.dist(60, 80, 100, 100, 400, 3);   // axis points up/right (moon)
    out.lowLevel = G.dist(0, -100, 100, 100, 400, 2); out.long = [Math.round(along), Math.round(across)];
    const c = document.createElement('canvas'); c.width = 900; c.height = 900; const cx = c.getContext('2d'); out.n = G.draw(cx, 300, 500, 200); const d = cx.getImageData(0, 0, 900, 900).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) k++; out.k = k;
    G.off = true; out.off = G.dist(0, -100, 100, 100, 400, 3); G.off = false; G.set('round'); out.stored = localStorage.getItem('hub_r404_gs'); U.moon = om; return out;
  });
  ok(r.round === 50 && r.lowLevel === 100 && r.stored === null && r.off === 100, 'round / low level / off = old distance', r);
  ok(r.long[1] > r.long[0] * 1.5, 'long field: along the axis counts closer than across it', r.long);
  ok(r.n === 1 && r.k > 100, 'reach ellipse draws', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
