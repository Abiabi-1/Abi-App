const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  await p.setViewportSize({ width: 1366, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => { window.hubShow('day'); localStorage.setItem('hub_r312_tree', JSON.stringify({ a1: 3, a2: 1 })); }); await p.reload(); await p.waitForTimeout(3500); const s2 = p.getByText('Use this device only for now'); if (await s2.count()) await s2.first().click().catch(() => {});
  const r = await p.evaluate(async () => { window.hubShow('day'); await new Promise(s => setTimeout(s, 2500)); const t = hubR312tree, o = {}; await new Promise(s => setTimeout(s, 1500)); o.base = [t.lv('a1'), t.lv('a2')];
    hubR361.setCap('a1', 1); o.capped = t.lv('a1'); o.raw = t.rawLv('a1'); o.stored = JSON.parse(localStorage.getItem('hub_r312_tree')).a1; hubR355.setOff('a1', true); o.off = t.lv('a1'); hubR355.setOff('a1', false);
    hubR361.setCap('a2', 1); o.noCap = hubR361.cap('a2'); // level 1 owned: no cap stored
    hubR312.open(); await new Promise(s => setTimeout(s, 500)); hubR312.tab('tree'); const nb = document.querySelector('#r312Shop [data-a="tr_sel"][data-i="a1"]'); o.nb = !!nb; if (nb) nb.click(); await new Promise(s => setTimeout(s, 1800)); const btns = document.querySelectorAll('#r312Shop [data-r361="set"]'); o.btns = btns.length; if (btns.length) { btns[2].click(); await new Promise(s => setTimeout(s, 200)); o.after = t.lv('a1'); document.querySelectorAll('#r312Shop [data-r361="set"]')[0].click(); await new Promise(s => setTimeout(s, 200)); o.back = t.lv('a1'); } return o; });
  ok(r.base[0] === 3 && r.capped === 1 && r.raw === 3 && r.stored === 3, 'cap lowers active layer, stored level stays', r); ok(r.off === 0, 'off switch still wins', r); ok(r.noCap === 0, 'no cap for single layer', r); ok(r.btns === 3 && r.after === 3 && r.back === 1, 'buttons switch layers', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
