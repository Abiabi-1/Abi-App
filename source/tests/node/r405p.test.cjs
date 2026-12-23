// R405d: pinned moonlet placed by hand
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vw of [1366, 390]) {
    const ctx = await H.context(b, { viewport: { width: vw, height: vw > 500 ? 900 : 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const P = hubR405p, T = hubR312tree, ol = T.lv; localStorage.removeItem('hub_r405_pins');
      const ln = { cx: 200, cy: 200, desk: false }, A = 100, B = 40, ph = -0.24;
      const a0 = P.angle(300, 200, ln, A, B, ph), a1 = P.angle(200, 240, ln, A, B, ph), ld = { cx: 200, cy: 200, desk: true };
      const x = 200 + 100 * Math.cos(1) * Math.cos(ph) - 40 * Math.sin(1) * Math.sin(ph), y = 200 + 100 * Math.cos(1) * Math.sin(ph) + 40 * Math.sin(1) * Math.cos(ph);
      const a2 = P.angle(x, y, ld, A, B, ph);
      const m = { pin: true }, none = P.step(m, 0, ln, A, B, ph); T.lv = id => id === 'm1' ? 3 : ol(id);
      const none3 = P.step(m, 0, ln, A, B, ph);
      localStorage.setItem('hub_r405_pins', '{"1":0.5}'); const reload = JSON.parse(localStorage.getItem('hub_r405_pins'));
      P.off = true; const offv = P.step(m, 1, ln, A, B, ph); P.off = false; P.free(); const freed = localStorage.getItem('hub_r405_pins'); T.lv = ol;
      const low = P.step(m, 0, ln, A, B, ph);
      return { a0, a1, a2, none, none3, reload, offv, freed, low };
    });
    ok(Math.abs(r.a0) < 0.01 && Math.abs(r.a1 - Math.PI / 2) < 0.01, vw + ' angle on the plain orbit', r);
    ok(Math.abs(r.a2 - 1) < 0.01, vw + ' angle on the rotated desktop orbit', r);
    ok(r.none === null && r.none3 === null && r.offv === null && r.low === null, vw + ' nothing changes unless Pin III is learned, a moonlet was placed and the switch is on', r);
    ok(r.freed === null, vw + ' Free all clears storage', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
