// R408: owner picks R277 65, 66, 71, 72, 74, 75
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vw of [1366, 390]) {
    const ctx = await H.context(b, { viewport: { width: vw, height: vw > 500 ? 900 : 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const P = hubR408, S = P.state, t = 1e7; P.rand = () => 0.9; S.streak = 0; S.hotTo = 0;
      P.hit('ast', 2, 0, t); P.hit('ast', 2, 0, t + 1); P.hit('ast', 1, 0, t + 2); P.hit('ast', 2, 0, t + 3); const broken = S.hotTo;
      P.hit('ast', 2, 0, t + 4); P.hit('ast', 2, 0, t + 5); const hot = S.hotTo - t;
      let used = 0; const o = hubR269a.boost; hubR269a.boost = f => { used = f; return true; }; const b0 = S.boosts; P.hit('mlt', 0, 1, t + 100); P.hit('mlt', 0, 1, t + 200); const boosted = S.boosts - b0; hubR269a.boost = o;
      P.rand = () => 0.01; P.hit('ast', 0, 1, t); const rare = S.rare; P.rand = () => 0.9;
      S.hitAt = t; S.wobAt = 0; const w0 = S.wobbles, ob = { x: 100, y: 100, S: 1, op: 1 };
      P.tick(ob, t + 10000); const early = S.wobbles - w0; P.tick(ob, t + 21000); const late = S.wobbles - w0;
      const c = document.getElementById('r408Fx').getContext('2d'); const px = () => c.getImageData(60, 60, 80, 80).data.some((v, i) => i % 4 === 3 && v);
      const drawn = px(); P.tick({ x: 100, y: 100, S: 1, op: 0 }, t + 21100); const cleared = !px();
      return { broken, hot, used, boosted, rare, early, late, drawn, cleared, shakes: S.shakes };
    });
    ok(r.broken === 0 && r.hot > 4000 && r.hot < 4010, vw + ' 65 white-hot only after three hard hits in a row', r);
    ok(r.used === 1.25 && r.boosted === 1, vw + ' 66 one boost after a moon hit', r);
    ok(r.rare === 'gold', vw + ' 74 rare meteor', r);
    ok(r.early === 0 && r.late === 1, vw + ' 72 idle wobble after 20 s', r);
    ok(r.drawn && r.cleared && r.shakes >= 5, vw + ' 71 sparks drawn and cleared, 75 shake', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
