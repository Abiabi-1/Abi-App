// R411: Second rock, Black hole, Fusion
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    await p.evaluate(() => { window.__L = { a10: 0, m8: 0, m9: 0 }; const o = hubR312u.lv; hubR312u.lv = id => (id in __L ? __L[id] : o(id)); hubR411.sync(); });
    const off = await p.evaluate(() => hubR411.rocks().length === 0 && !hubR411.hole(100, 100) && !document.getElementById('r411Hole'));
    await p.evaluate(() => { __L = { a10: 3, m8: 3, m9: 3 }; hubR411.sync(); }); await p.waitForTimeout(900);
    const n = await p.evaluate(() => ({ n: hubR411.rocks().length, chip: !!document.getElementById('r411Hole'), pos: hubR411.rocks()[0] && { x: hubR411.rocks()[0].x, y: hubR411.rocks()[0].y } }));
    // real drag and throw of a rock
    const q = n.pos; await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.mouse.move(q.x + 40, q.y + 60, { steps: 4 }); await p.mouse.move(q.x + 90, q.y + 140, { steps: 3 }); await p.mouse.up();
    const thrown = await p.evaluate(() => hubR411.rocks()[0].mode);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, A = hubR411, R = A.rocks();
      R[0].mode = 'fly'; R[1].mode = 'fly'; R[0].x = R[1].x = 180; R[0].y = R[1].y = 400; A.stepRocks(0.016, performance.now()); o.merged = R.length === 1 && R[0].big; const big = R[0]; A.moonHit(big); A.moonHit(big); o.still = big.big; A.moonHit(big); o.split = !big.big && A.rocks().length === 2;
      o.hole = A.hole(200, 300, 1, 0) && !A.hole(200, 300); const h = A.holes()[0]; R[0].mode = 'fly'; R[0].x = 205; R[0].y = 300; R[0].vx = R[0].vy = 0; A.stepHole(h, 0.016, h.t + 100); o.grew = h.r > 20; A.stepHole(h, 0.016, h.t + 6100); o.burst = R[0].vx > 500;
      const el = () => document.createElement('div'), real = hubR312u.mls; const a = { mode: 'held', x: 100, y: 100, el: el() }, c = { mode: 'orbit', x: 110, y: 100, el: el() }; hubR312u.mls = () => [a, c]; const L = []; const rl = hubR269a.launch; hubR269a.launch = (bd, vx, vy) => L.push(vx);
      A.stepFusion(performance.now()); o.fused = a.el.style.scale === '1.7' && c.el.style.visibility === 'hidden'; a.mode = 'fly'; const now = performance.now(); A.stepFusion(now); A.stepFusion(now + 900); o.split2 = L.length >= 2 && a.el.style.scale === '' && c.el.style.visibility === ''; hubR312u.mls = real; hubR269a.launch = rl;
      return o;
    });
    ok(off, t + 'nothing without the skills', off); ok(n.n === 2 && n.chip, t + 'two extra rocks and the Hole chip', n); ok(thrown === 'fly', t + 'a rock can be dragged and thrown', thrown);
    ok(r.merged && r.still && r.split, t + 'merge, then split after 3 moon hits', r); ok(r.hole && r.grew && r.burst, t + 'black hole grows and bursts where aimed', r); ok(r.fused && r.split2, t + 'fusion: heavy, launch, split', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
