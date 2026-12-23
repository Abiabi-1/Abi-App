// R404o: split / multiply patterns
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const P = hubR404pat, U = hubR312u, out = {}; P.set({ sp: '', mu: '' });
    out.def = P.angle(0, 4, 1, 100, 100, 3, 0); P.set({ sp: 'cross' });
    out.cross = [0, 1, 2, 3].map(i => Math.round(P.angle(i, 4, 1, 100, 100, 3, 0) * 100) / 100); out.crossLow = P.angle(0, 3, 1, 100, 100, 2, 0);
    P.set({ sp: 'same' }); out.same = [0, 1, 2, 3].map(i => P.angle(i, 4, 0, 100, 100, 3, 0)); const sp = Math.max(...out.same) - Math.min(...out.same);
    const od = U.disc; U.disc = () => ({ x: 400, y: 100, R: 50 }); P.set({ mu: 'conv' }); const a = [0, 1, 2].map(i => P.angle(i, 3, 2, 100, 100, 0, 3)); const base = Math.atan2(0, 300); out.conv = a.map(v => Math.round((v - base) * 100) / 100); out.convLow = P.angle(0, 3, 2, 100, 100, 0, 2); U.disc = od;
    P.off = true; out.off = P.angle(0, 4, 1, 100, 100, 3, 3); P.off = false; P.set({ sp: '', mu: '' }); out.stored = localStorage.getItem('hub_r404_pat'); out.spread = sp;
    // engine: a real hit with cross pattern spawns pieces at right angles
    const T = hubR312tree, ol = T.lv; T.lv = id => id === 'a1' ? 3 : ol.call(T, id); P.set({ sp: 'cross' }); hubR312sk.hit(300, 300, 0, -1, 0, null, 0, 600); out.pieces = hubR312sk.pieces().length; T.lv = ol; P.set({ sp: '' }); return out;
  });
  ok(r.def === null && r.stored === null, 'default = old angles', r.def);
  ok(JSON.stringify(r.cross) === '[1,2.57,4.14,5.71]' && r.crossLow === null, 'cross = right angles, only at Split III', r.cross);
  ok(r.spread < 0.5 && r.same.length === 4, 'same path = narrow fan', r.spread);
  ok(r.conv.every((v, i) => Math.abs(v - (i - 1) * 0.18) < 0.02) && r.convLow === null, 'converge aims at the moon, only at Multiply III', r.conv);
  ok(r.off === null, 'off flag = old behaviour');
  ok(r.pieces >= 1, 'engine hit still spawns pieces with the hook', r.pieces);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
