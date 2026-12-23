// R404v: pair labels + saved arrangements
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const X = hubR404pl, P = hubR312po, a = P.pairs(), out = {}; a.length = 0;
    a.push({ o: { x: 200, y: 300, s: 'day', pend: 0 }, b: { x: 900, y: 500, s: 'day', pend: 0 } }, { o: { x: 400, y: 600, s: 'day', pend: 0 } });
    out.noLabel = X.label(a[0]) === ''; X.setLabel(a[0], '  Work <b>shortcut-long-name '); out.label = X.label(a[0]); out.len = out.label.length <= 14 && out.label.indexOf('<') < 0;
    out.stable = X.label({ o: { x: 203, y: 301 } }) === out.label; a.splice(1, 0, { o: { x: 50, y: 50 } }); out.afterInsert = X.label(a[0]) === out.label;
    a.splice(1, 1); const c = document.createElement('canvas'); c.width = 1400; c.height = 900; out.drawn = X.drawAll(c.getContext('2d'), a);
    const n1 = X.save('Desk'), n2 = X.save('Desk'); out.names = [n1, n2];
    a.length = 0; a.push({ o: { x: 10, y: 10, s: 'day', pend: 0 } }); out.restored = X.restore('Desk'); out.pairsBack = a.length;
    out.pos = [Math.round(a[0].o.x), Math.round(a[0].o.y)]; out.lblBack = X.label(a[0]);
    out.beforeSaved = X.lib().some(e => e.name === 'Before restore' && e.pairs.length === 1);
    X.remove('Desk'); out.removed = !X.lib().some(e => e.name === 'Desk'); out.missing = X.restore('nope');
    a.length = 0; out.emptySave = X.save('x'); X.off = true; return out;
  });
  ok(r.noLabel && r.label.length > 0 && r.len && r.stable && r.afterInsert, 'label stored, trimmed, stable when pairs shift', r);
  ok(r.drawn === 2, 'labels drawn beside both ends', r);
  ok(r.names[0] === 'Desk' && r.names[1] === 'Desk 2', 'second save of same name does not overwrite', r.names);
  ok(r.restored === true && r.pairsBack === 2 && r.pos[0] === 200 && r.pos[1] === 300 && r.lblBack === r.label, 'restore puts pairs, positions and labels back', r);
  ok(r.beforeSaved === true, 'current arrangement kept as Before restore', r);
  ok(r.removed && r.missing === false && r.emptySave === null, 'delete, missing and empty cases', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
