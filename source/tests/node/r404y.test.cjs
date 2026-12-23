// R404u: exit shower direction
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const X = hubR404ex, out = {}; X.set('narrow');
    const nd = X.spawn(100, 100, { x: 1, y: 0 }, 'narrow'), wd = X.spawn(100, 100, { x: 1, y: 0 }, 'wide'), up = X.spawn(0, 0, { x: 0, y: -1 }, 'narrow');
    out.n = [nd.length, wd.length]; const ang = a => a.map(p => Math.atan2(p.vy, p.vx)); const spr = a => Math.max(...ang(a)) - Math.min(...ang(a)); out.spread = [Math.round(spr(nd) * 100) / 100, Math.round(spr(wd) * 100) / 100];
    out.upDir = up.every(p => p.vy < -400);
    out.fallback = X.dir(5, 5);
    const U = hubR312u, ol = U.lv; U.lv = id => id === 'p5' ? 3 : 0; out.run = X.run(300, 300); out.cnt = X.count(); U.lv = id => id === 'p5' ? 2 : 0; out.low = X.run(300, 300); X.off = true; U.lv = id => id === 'p5' ? 3 : 0; out.off = X.run(1, 1); X.off = false;
    X.set('wide'); out.form = X.form(); X.set('narrow'); out.stored = localStorage.getItem('hub_r404_ex'); U.lv = ol; return out;
  });
  ok(JSON.stringify(r.n) === '[4,8]' && r.spread[0] < .3 && r.spread[1] > .9, 'narrow 4 rocks, wide 8 rocks wider', r);
  ok(r.upDir && r.fallback.y === -1, 'direction follows the given exit; fallback is up', r);
  ok(r.run === true && r.cnt === 4 && r.low === false && r.off === false, 'runs only at Exit shower III, not when off', r);
  ok(r.form === 'wide' && r.stored === null, 'formation saved; default clears storage', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
