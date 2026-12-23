// R404aa: set unlock preview
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const X = hubR404sp, items = hubR312.items, out = {}; const start = items.filter(i => !i.crate && !i.earn && i.p && !/^(set_|lv_|th_)/.test(i.id)), ast = start.filter(i => i.s === 'ast');
    const own = {}; ast.slice(0, 2).forEach(i => own[i.id] = 1);
    let d = X.data(items, own, 0); out.d0 = [d[0].have, d[0].of === ast.length, d[0].miss.length === ast.length - 2, d[0].open, d[1].of === start.length, d[2].have, d[2].of];
    ast.forEach(i => own[i.id] = 1); d = X.data(items, own, 1); out.done1 = d[0].have === d[0].of && d[0].open && d[1].open === false && d[0].miss.length === 0;
    for (let i = 0; i < 14; i++) own['x' + i] = 1; d = X.data(items, own, 3); out.cap = d[2].have === 12 && d[2].open;
    out.html = X.html(d).indexOf('bonus ready') > 0; out.none = X.html(X.data(items, {}, 0)).indexOf('needed') > 0; X.off = true; return out;
  });
  ok(r.d0[0] === 2 && r.d0[1] && r.d0[2] && r.d0[3] === false && r.d0[4] && r.d0[5] === 2 && r.d0[6] === 12, 'counts and missing starter looks', r);
  ok(r.done1 && r.cap, 'complete sets and the 12-item cap', r);
  ok(r.html && r.none, 'text shows bonus ready / level needed', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
