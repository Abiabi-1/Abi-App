// R404n: boost origin ring + passing glow
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vw of [1366, 390]) {
    const ctx = await H.context(b, { viewport: { width: vw, height: vw > 500 ? 900 : 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const B = hubR404bo, U = hubR312u, c = document.createElement('canvas'); c.width = 900; c.height = 900; const cx = c.getContext('2d'), out = {};
      const px = () => { const d = cx.getImageData(0, 0, 900, 900).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) k++; return k; };
      const e = { x: 200, y: 700, l: 3, t: 0, mx: 600, my: 200 };
      out.n0 = B.draw(cx, e, 100); out.k0 = px(); cx.clearRect(0, 0, 900, 900);
      out.n1 = B.draw(cx, Object.assign({}, e, { l: 1 }), 100); cx.clearRect(0, 0, 900, 900);
      out.nl = B.draw(cx, e, 1000); cx.clearRect(0, 0, 900, 900); out.nend = B.draw(cx, e, 1450); out.nfin = B.draw(cx, e, 1550); cx.clearRect(0, 0, 900, 900); out.ndone = B.draw(cx, Object.assign({}, e, { l: 1 }), 950);
      out.hit = B.hit(300, 300, 2); B.off = true; out.offh = B.hit(1, 1, 3); B.off = false;
      const T = hubR312tree, ol = T.lv; T.lv = id => id === 'r2' ? 3 : ol.call(T, id); out.viaEngine = (function () { const before = B.hit(0, 0, 0); hubR312fx.boost(120, 500); return B.hit(0, 0, 0) - before; })(); T.lv = ol; return out;
    });
    ok(r.n0 >= 3 && r.k0 > 80 && r.n1 <= 2, vw + ' rings + glow at level III, rings only at level I', r);
    ok(r.nl >= 2 && r.nend >= 2 && r.nfin === 0 && r.ndone === 0, vw + ' glow ends, rings fade', r);
    ok(r.hit >= 1 && r.offh === 0, vw + ' hit queues; off flag does nothing', r);
    ok(r.viaEngine >= 2, vw + ' engine boost() feeds the marks', r.viaEngine);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
