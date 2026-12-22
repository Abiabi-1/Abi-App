// R402: trail trimmed on return (81) and while held (82).
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => {
    const A = hubR349, o = { x: 300, y: 300, S: 1, op: 1, gone: false, txt: '1' };
    const n0 = hubR402.n; A.feedAst(Object.assign({}, o, { md: 'orbit' })); const n1 = hubR402.n;
    A.feedAst(Object.assign({}, o, { md: 'return' })); const n2 = hubR402.n; A.feedAst(Object.assign({}, o, { md: 'held' })); const n3 = hubR402.n;
    hubR402.off = true; A.feedAst(Object.assign({}, o, { md: 'held' })); const n4 = hubR402.n; hubR402.off = false;
    return { n0, n1, n2, n3, n4, trim: typeof A.trim };
  });
  ok(r.trim === 'function' && r.n1 === r.n0 && r.n2 === r.n1 + 1 && r.n3 === r.n2 + 1 && r.n4 === r.n3, 'return / held trim the trail; orbit and the off flag do not', r);
  const live = await p.evaluate(() => { const c = hubR312.eqId; return typeof c; }); ok(live === 'function', 'shop api intact');
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
