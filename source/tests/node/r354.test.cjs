// R354 skin tiers: engine, catalogue coverage, preview isolation, lean, rapid tier changes
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
(async () => {
  let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.setViewportSize({ width: 1366, height: 800 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
  const r = await p.evaluate(async () => {
    const o = {}; o.have = !!window.hubR354;
    const cat = hubR354.catalogue(); o.n = cat.length; o.tiered = cat.filter(c => c.tiered).length; o.nofam = cat.filter(c => c.tiered && !c.fam).map(c => c.id);
    // every tiered asteroid draws at every tier (non-empty pixels beyond the base paint), for ALL asteroid items
    const ast = hubR312.items.filter(i => i.s === 'ast'); o.ast = ast.length; o.bad = [];
    const cv = document.createElement('canvas'); cv.width = 240; cv.height = 240; const x = cv.getContext('2d');
    for (const it of ast.filter(i => !(window.hubTierOwn || {})[i.id])) {  /* own tiers: r441 */ const eng = hubR354.make(); let prev = 0; for (let T = 0; T <= 8; T++) { x.clearRect(0, 0, 240, 240); try { for (let k = 0; k < 3; k++) eng.draw(x, { id: it.id, T, cx: 120, cy: 120, rr: 22, now: 1000 + k * 40 + T * 5000, vx: 0, vy: 0, vis: 1 }); } catch (e) { o.bad.push(it.id + ':T' + T + ':' + e.message); } const d = x.getImageData(0, 0, 240, 240).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; if (T >= 2 && n === 0) o.bad.push(it.id + ':T' + T + ':empty'); } }
    // shop state untouched by preview
    const before = JSON.stringify(hubR312.shop()); hubR354.state.T = 5; hubR354.pv(x, ast[0], 120, 120, 22, 0, 240, 240, false); o.same = before === JSON.stringify(hubR312.shop());
    // rapid tier changes leave nothing behind
    const e2 = hubR354.make(); for (let i = 0; i < 40; i++) { e2.draw(x, { id: ast[1].id, T: i % 9, cx: 120, cy: 120, rr: 22, now: 20000 + i * 16, vx: 0, vy: 0, vis: 1 }); }
    for (let i = 0; i < 200; i++) e2.draw(x, { id: ast[1].id, T: 0, cx: 120, cy: 120, rr: 22, now: 21000 + i * 30, vx: 0, vy: 0, vis: 1 }); o.leftK = Object.values(e2.k).reduce((a, b) => a + b, 0); o.leftP = e2.P.length + e2.S.length;
    // lean mode
    window.__r348lean = true; const e3 = hubR354.make(); for (let i = 0; i < 60; i++) e3.draw(x, { id: ast[2].id, T: 8, cx: 120, cy: 120, rr: 22, now: 30000 + i * 16, vx: 50, vy: 0, vis: 1 }); o.lean = e3.P.length; window.__r348lean = false;
    return o;
  });
  ok(r.have && r.n >= 150, 'engine + catalogue registered', r);
  ok(r.nofam.length === 0, 'every tiered item has a family', r.nofam);
  ok(r.bad.length === 0, 'every asteroid draws at every tier (' + r.ast + ' items)', r.bad.slice(0, 5));
  ok(r.same, 'preview does not change the shop state');
  ok(r.leftK < 0.05 && r.leftP === 0, 'rapid tier changes resolve cleanly', r);
  ok(r.lean > 0 && r.lean <= 16, 'lean mode keeps pieces but fewer', r);
  // showroom chips present
  const sh = await p.evaluate(async () => { const i = hubR312.byId.sr_solar || hubR312.items.find(i => i.s === 'ast'); return hubR354.chips(i).indexOf('data-r354="8"') > 0 && hubR354.chips(hubR312.items.find(i => i.s === 'ttl')).indexOf('Not tiered') > 0; });
  ok(sh, 'showroom tier chips T0-T8, titles say not tiered');
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3));
  await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
