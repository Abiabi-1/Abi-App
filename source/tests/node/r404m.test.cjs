// R404l: meteor call chained landing
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vw of [1366, 390]) {
    const ctx = await H.context(b, { viewport: { width: vw, height: vw > 500 ? 900 : 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(6500);
    const r = await p.evaluate(() => {
      const T = hubR312tree, ol = T.lv; T.lv = id => id === 'a4' ? 3 : ol.call(T, id); const M = hubR404mc, out = {};
      M.set({ side: '', far: 0 }); out.def = M.plan(500, 400);
      M.set({ side: 'l' }); out.l = M.plan(500, 400); M.set({ side: 'r', far: 1 }); out.rf = M.plan(500, 400);
      hubR312mt.reset(); hubR312mt.call(500, 400); out.rec = M.last();
      M.set({ side: 'l', far: 0 }); hubR312mt.reset(); hubR312mt.call(500, 400); out.recL = M.last();
      const c = document.createElement('canvas'); c.width = 900; c.height = 900; const cx = c.getContext('2d'); const n = M.draw(cx, out.recL, 100), n2 = M.draw(cx, out.recL, 2000);
      const px = cx.getImageData(0, 0, 900, 900).data; let k = 0; for (let i = 3; i < px.length; i += 4) if (px[i]) k++;
      M.off = true; out.off = M.plan(500, 400); M.off = false; M.set({ side: '', far: 0 }); out.stored = localStorage.getItem('hub_r404_mc'); T.lv = ol; out.n = n; out.n2 = n2; out.k = k; return out;
    });
    ok(r.def === null && r.stored === null, vw + ' default keeps the old random behaviour', r.def);
    ok(r.l.x === 340 && r.l.y === 360 && r.rf.x === 760, vw + ' side and distance choice', { l: r.l, rf: r.rf });
    ok(r.rec && r.rec.b[0] === 760 && r.recL && r.recL.b[0] === 340, vw + ' call records the planned landing', { rec: r.rec && r.rec.b, recL: r.recL && r.recL.b });
    ok(r.n === 3 && r.n2 === 0 && r.k > 30, vw + ' marks draw then fade', r);
    ok(r.off === null, vw + ' off flag returns to old behaviour');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
