// R407: wingman own trail + 'Split and reform' (161), loadouts keep dragged pin places (214)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vw of [1366, 390]) {
    const ctx = await H.context(b, { viewport: { width: vw, height: vw > 500 ? 900 : 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(async () => {
      const W5 = hubR405, T = hubR312tree, ol = T.lv; localStorage.removeItem('hub_r405_pins'); localStorage.removeItem('hub_r404_lopin');
      const off = W5.split(1, 1, 3); T.lv = id => (id === 'r4' || id === 'm1') ? 3 : ol(id);
      W5.set('form2', 'split'); const sp = [W5.split(-1, 0, 3), W5.split(0, 0, 1)], f2 = W5.form2(1, 1, 3);
      const cv = document.createElement('canvas'); cv.width = cv.height = 200; const cx = cv.getContext('2d');
      const pts = []; for (let i = 0; i < 9; i++) pts.push(20 + i * 18, 100);
      const tr = W5.trail(cx, pts, 26, 1), painted = cx.getImageData(0, 0, 200, 200).data.some((v, i) => i % 4 === 3 && v);
      hubR312rk.launched({}); await new Promise(z => setTimeout(z, 900)); const flew = hubR312rk.count();
      W5.set('form2', '');
      hubR405p.set({ 1: 0.5, 2: 1.25 }); hubR404lp.save(0); hubR405p.free(); hubR404lp.wear(0); const back = hubR405p.get();
      localStorage.setItem('hub_r404_lopin', '{"1":[0]}'); hubR405p.set({ 3: 2 }); hubR404lp.wear(1); const old = hubR405p.get();
      T.lv = ol; return { off, sp, f2, tr, painted, flew, tn: W5.tn | 0, back, old };
    });
    ok(r.off === 0 && r.sp[0] === -110 && r.sp[1] === 110 && r.f2 === null, vw + ' split only when learned and chosen', r);
    ok(r.tr && r.painted && r.flew > 0 && r.tn > 1, vw + ' wingmen wear the rocket trail in flight', r);
    ok(r.back['1'] === 0.5 && r.back['2'] === 1.25, vw + ' loadout restores dragged places', r);
    ok(r.old['3'] === 2, vw + ' old slot leaves dragged places alone', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
