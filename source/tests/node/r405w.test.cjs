// R405c: missile tap target + converge/spread, wingmen second formation
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vw of [1366, 390]) {
    const ctx = await H.context(b, { viewport: { width: vw, height: vw > 500 ? 900 : 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const P = hubR405, T = hubR312tree, U = hubR312u, ol = T.lv; T.lv = id => (id === 'r4' || id === 'r5') ? 3 : ol(id);
      const mp = { x: 500, y: 300, R: 100 }; P.moon = () => mp; localStorage.removeItem('hub_r405_cfg');
      const none = P.aim({ x: 500, y: 300, R: 100 }, 0, 4), f0 = P.form2(1, 0, 3);
      const hit = P.pick(560, 330), miss = P.pick(900, 900); const c = P.cfg();
      const a0 = P.aim({ x: 500, y: 300, R: 100 }, 0, 4);
      P.set('spread', 1); const a1 = P.aim({ x: 500, y: 300, R: 100 }, 0, 4), a2 = P.aim({ x: 500, y: 300, R: 100 }, 1, 4);
      P.set('form2', 'wide'); const w = P.form2(1, 0, 3), wf = (P.set('form2', 'file'), P.form2(1, 0, 3));
      P.set('form2', ''); const wn = P.form2(1, 0, 3);
      T.lv = id => (id === 'r4' || id === 'r5') ? 2 : ol(id); const low = [P.form2(1, 0, 3), P.aim({ x: 500, y: 300, R: 100 }, 0, 4)];
      P.off = true; T.lv = id => (id === 'r4' || id === 'r5') ? 3 : ol(id); const offs = [P.form2(1, 0, 3), P.aim({ x: 500, y: 300, R: 100 }, 0, 4)]; P.off = false;
      const ms = [{ k: 'm', x: 0, y: 0, tx: 100, ty: 0, w: 0 }, { k: 'm', x: 0, y: 0, tx: 400, ty: 0, w: 0.09 }]; const s0 = P.sync(ms); P.set('coord', 1); const s1 = P.sync(ms); const wsync = [ms[0].w, ms[1].w]; P.set('coord', '');
      P.set('spread', ''); P.set('tmode', ''); P.set('mtx', ''); P.set('mty', ''); const cleared = localStorage.getItem('hub_r405_cfg'); T.lv = ol;
      return { s0, s1, wsync, none, f0, hit, miss, c, a0, a1, a2, w, wf, wn, low, offs, cleared };
    });
    ok(r.none === null && r.f0 === null, vw + ' defaults change nothing', r);
    ok(r.hit === true && r.miss === false && r.c.mtx === 0.6 && r.c.mty === 0.3, vw + ' tap on the moon stores the point, a tap outside does not', r);
    ok(r.a0 && Math.abs(r.a0.x - 560) < 1 && Math.abs(r.a0.y - 330) < 1, vw + ' missiles aim at the tapped point', r);
    ok(r.a1 && r.a2 && (Math.abs(r.a1.x - r.a2.x) > 5 || Math.abs(r.a1.y - r.a2.y) > 5), vw + ' spread puts missiles on different points round it', r);
    ok(r.w === 68 && r.wf === 0 && r.wn === null, vw + ' second formation offsets and clear', r);
    ok(r.low[0] === null && r.low[1] === null && r.offs[0] === null && r.offs[1] === null && r.cleared === null, vw + ' only at III, off switch works, defaults clear storage', r);
    ok(r.s0 === 0 && r.s1 === 2 && r.wsync[0] > 0.5 && r.wsync[1] === 0, vw + ' Arrive together: the near missile waits, the far one goes first', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
