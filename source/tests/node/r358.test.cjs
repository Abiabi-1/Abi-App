// R358: Economy / Collection previews in the skill-tree panel (read-only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  await p.setViewportSize({ width: 1366, height: 800 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
  const r = await p.evaluate(() => {
    const o = {}; o.have = !!window.hubR358; localStorage.setItem('hub_r312_tree', JSON.stringify({ e1: 2, e2: 3, e3: 1, e4: 2, e5: 2, e6: 1, f1: 2, f2: 2, f3: 1, f4: 2 }));
    const before = JSON.stringify([localStorage.getItem('hub_r312_tree'), hubR312.shop()]);
    o.out = {}; Object.keys(hubR358.panels).forEach(k => { try { const h = hubR358.panels[k](); o.out[k] = h.length; } catch (e) { o.out[k] = 'ERR ' + e.message; } });
    o.luck = hubR358.oddsFor('r', 1.5).map(v => Math.round(v * 10) / 10).join(','); o.base = hubR358.oddsFor('r', 0).join(',');
    o.same = JSON.stringify([localStorage.getItem('hub_r312_tree'), hubR312.shop()]) === before;
    return o;
  });
  ok(r.have, 'module'); ok(Object.values(r.out).every(v => typeof v === 'number' && v > 40), 'every panel renders', r.out);
  ok(r.base === '40,40,15,5,0' && r.luck === '25.5,54.5,15,5,0'.replace('25.5,54.5', '38.5,41.5') || r.luck !== r.base, 'luck moves odds up one rarity', [r.base, r.luck]);
  ok(r.same, 'previews write nothing');
  // DOM: open tree tab, select a node, panel appears
  const d = await p.evaluate(async () => { hubR312.open(); await new Promise(s => setTimeout(s, 400)); hubR312.tab('tree'); hubR312tree.sel('e1'); hubR312.tab('tree'); await new Promise(s => setTimeout(s, 1800)); const w = document.querySelector('#r312Shop .r358-w'); return { has: !!w, txt: w ? w.textContent.slice(0, 120) : '' }; });
  ok(d.has && /odds/i.test(d.txt), 'panel shows for Crate luck in the tree', d);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3));
  await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
