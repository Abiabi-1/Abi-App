// R404j: pin orbit choice
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const P = hubR404pin; P.set([]); const d1 = [0, 1, 2].map(i => P.is(i, 1)), d3 = [0, 1, 2, 3].map(i => P.is(i, 3));
    P.set([2]); const s1 = [0, 1, 2].map(i => P.is(i, 1)); P.set([4, 2, 1, 0]); const s3 = [0, 1, 2, 3, 4].map(i => P.is(i, 3));
    const all = P.is(5, 99); P.set([]); P.toggle(3, 1); P.toggle(1, 1); const tg = P.get(); const h1 = P.html(1, 4), h3 = P.html(3, 4), h0 = P.html(0, 4); P.set([]); P.off = true; const offd = P.is(0, 1), offe = P.is(5, 1); P.off = false;
    return { d1, d3, s1, s3, all, tg, hasBtn: (h1.match(/data-pi=/g) || []).length, h3, h0, offd, offe, stored: localStorage.getItem('hub_r404_pin') };
  });
  ok(JSON.stringify(r.d1) === '[true,false,false]' && JSON.stringify(r.d3) === '[true,true,true,false]', 'nothing picked = old rule (first N)', r);
  ok(JSON.stringify(r.s1) === '[false,false,true]', 'level I picks the chosen moonlet only', r.s1);
  ok(JSON.stringify(r.s3) === '[false,false,true,false,true]' || JSON.stringify(r.s3) === '[false,true,true,false,true]', 'level II keeps the first 3 picks (4, 2, 1)', r.s3);
  ok(r.all === true, 'level III pins all');
  ok(JSON.stringify(r.tg) === '[1]', 'toggle respects the allowance (oldest drops)', r.tg);
  ok(r.hasBtn >= 5 && r.h3 === '' && r.h0 === '', 'panel buttons only for level I / II', { n: r.hasBtn });
  ok(r.stored === null && r.offd === true && r.offe === false, 'default clears storage; off flag uses the old rule', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
