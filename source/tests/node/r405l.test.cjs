// R405b: Link I / II tap pulse runs along the open chain and back
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vw of [1366, 390]) {
    const ctx = await H.context(b, { viewport: { width: vw, height: vw > 500 ? 900 : 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const P = hubR404t2, U = hubR312u, o = U.lv, om = U.mls; let lvl = 1; U.lv = id => id === 'm2' ? lvl : o(id);
      const ms = [{ x: 100, y: 100 }, { x: 300, y: 100 }, { x: 300, y: 300 }].map(m => Object.assign(m, { mode: 'orbit', vis: 1 })); U.mls = () => ms;
      const ord = hubR404l.order(ms);
      const a = P.route(ms, ord[0], 'cw', true), m = P.route(ms, ord[1], 'cw', true), e = P.route(ms, ord[2], 'cw', true), acw = P.route(ms, ord[2], 'acw', true);
      const s1 = P.start(ord[0], performance.now()); lvl = 2; const s2 = P.start(ord[1], performance.now()); lvl = 0; const s0 = P.start(ord[0]); lvl = 3; const s3 = P.start(ord[0]);
      U.lv = o; U.mls = om; return { a: a.length, m: m.length, e: e.length, aEnd: a[a.length - 1] === ord[0], eFirstNext: e[1] === ord[1], acwFirst: acw[1] === ord[1], s1, s2, s0, s3 };
    });
    ok(r.a === 5 && r.aEnd, vw + ' open route out to the end and back to the start', r);
    ok(r.m === 3 && r.e === 5 && r.eFirstNext, vw + ' tapping the end turns the pulse round', r);
    ok(r.s1 === 5 && r.s2 === 3 && r.s0 === 0 && r.s3 === 4, vw + ' pulse starts at I and II, not at 0; III keeps the closed loop', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
