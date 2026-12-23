// R405f: wingmen wear the equipped rocket look
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vw of [1366, 390]) {
    const ctx = await H.context(b, { viewport: { width: vw, height: vw > 500 ? 900 : 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const P = hubR405, T = hubR312tree, ol = T.lv; const rk = hubR349.items.filter(i => i.s === 'liv')[0];
      const px = c => { const d = c.getContext('2d').getImageData(0, 0, 120, 120).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 10) n++; return n; };
      const mk = () => { const c = document.createElement('canvas'); c.width = 120; c.height = 120; return c; };
      const origEq = hubR312.eqId; hubR312.eqId = s => s === 'liv' ? rk.id : origEq.call(hubR312, s);
      T.lv = id => id === 'r4' ? 3 : ol(id);
      const c1 = mk(), a = P.hull(c1.getContext('2d'), 60, 60, 0, 1, 40, 0), n1 = px(c1);
      const c2 = mk(), b2 = P.hull(c2.getContext('2d'), 60, 60, 1.2, 1, 40, 0), n2 = px(c2);
      P.off = true; const off = P.hull(mk().getContext('2d'), 60, 60, 0, 1, 40, 0); P.off = false;
      hubR312.eqId = () => null; const none = P.hull(mk().getContext('2d'), 60, 60, 0, 1, 40, 0);
      hubR312.eqId = origEq; T.lv = id => id === 'r4' ? 0 : ol(id); const low = P.hull(mk().getContext('2d'), 60, 60, 0, 1, 40, 0); T.lv = ol;
      return { id: rk.id, a, b2, n1, n2, off, none, low };
    });
    ok(r.a === true && r.b2 === true && r.n1 > 80 && r.n2 > 80, vw + ' wingman draws the equipped rocket, rotated with the heading', r);
    ok(r.off === false && r.low === false, vw + ' off switch / no wingmen skill = old arrowhead', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
