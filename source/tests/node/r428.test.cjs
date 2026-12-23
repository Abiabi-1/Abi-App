// R428: nine traits
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
  const r = await p.evaluate(() => {
    const A = hubR420, o = {}, m = { x: 600, y: 400, R: 60 };
    o.nine = A.all.length === 9; const old = A.traitOf('x1'); o.keep = ['sticky', 'fiery', 'magnetic'].includes(old); A.setTrait('x1', 'seeker'); o.set = A.traitOf('x1') === 'seeker'; A.setTrait('x1', ''); o.back = A.traitOf('x1') === old;
    const run = (t, a, ms) => { A.apply(a, ms || [], m, t, 0.1, true); return a; };
    o.heavy = run({ heavy: 1 }, { x: 100, y: 100, vx: 100, vy: 0 }).vx === 80; o.bouncy = run({ bouncy: 1 }, { x: 5, y: 100, vx: -100, vy: 0 }).vx === 125;
    o.seek = run({ seeker: 1 }, { x: 100, y: 100, vx: 0, vy: 0 }, [{ x: 200, y: 100, vx: 0, vy: 0, mode: 'fly' }]).vx > 0;
    let e = 0; try { run({ splitter: 1, vampire: 1, ghost: 1 }, { x: 600, y: 340, vx: 900, vy: 0 }); } catch (x) { e = String(x); } o.noErr = e === 0; o.heal = typeof hubR269a.heal === 'function'; return o;
  });
  for (const k of Object.keys(r)) ok(r[k], k, r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
