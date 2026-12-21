const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  await p.setViewportSize({ width: 1366, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => localStorage.setItem('hub_r312_tree', JSON.stringify({ p1: 1, p6: 1 }))); await p.reload(); await p.waitForTimeout(3500); const s2 = p.getByText('Use this device only for now'); if (await s2.count()) await s2.first().click().catch(() => {});
  const r = await p.evaluate(async () => { window.hubShow('day'); await new Promise(s => setTimeout(s, 2500)); const P = hubR312po, o = {}; const pr = P.pairs(); pr.length = 0; pr.push({ o: { x: 200, y: 300, s: 'day', t: 0 }, b: { x: 900, y: 400, s: 'day', t: 0 } }, { o: { x: 500, y: 200, s: '', t: 0 } }); o.n0 = P.pairs().length;
    hubR312.open(); await new Promise(s => setTimeout(s, 500)); hubR312.tab('tree'); await new Promise(s => setTimeout(s, 800)); document.querySelector('#r312Shop [data-a="tr_sel"][data-i="p6"]').click(); await new Promise(s => setTimeout(s, 1800));
    o.has = !!document.querySelector('#r312Shop .r363-w'); o.dots = document.querySelectorAll('#r312Shop .r363-d').length; o.rows = document.querySelectorAll('#r312Shop .r363-row').length;
    document.querySelector('#r312Shop [data-r363="del"][data-i="0"]').click(); await new Promise(s => setTimeout(s, 400)); o.n1 = P.pairs().length; o.saved = JSON.parse(localStorage.getItem('hub_r312_pp') || '[]').length;
    document.querySelector('#r312Shop [data-r363="clr"]').click(); await new Promise(s => setTimeout(s, 400)); o.n2 = P.pairs().length; o.saved2 = JSON.parse(localStorage.getItem('hub_r312_pp') || '[]').length; return o; });
  ok(r.n0 === 2 && r.has && r.dots === 3 && r.rows === 2, 'panel lists pairs and map dots', r); ok(r.n1 === 1 && r.saved === 1, 'remove one pair, saved', r); ok(r.n2 === 0 && r.saved2 === 0, 'remove all', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
