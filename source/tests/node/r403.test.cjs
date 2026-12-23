// R403: settle / re-fade (55, 84), item-colour debris (79), portal exit streak (87, 109, 110, 156)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => {
    const A = hubR349, got = []; const orig = A.feedAst; const o = { x: 300, y: 300, S: 1, op: 1, gone: false, txt: '1' };
    const sl = ms => new Promise(r => setTimeout(r, ms));
    // entering: opacity rises gradually to 1 (live frames feed too, so drive it from 0)
    for (let i = 0; i < 6; i++) { A.feedAst(Object.assign({}, o, { op: 0 })); }
    const a = Object.assign({}, o); A.feedAst(a); const first = a.op; await sl(16); const b2 = Object.assign({}, o); A.feedAst(b2); const second = b2.op;
    for (let i = 0; i < 25; i++) { A.feedAst(Object.assign({}, o)); } const d = Object.assign({}, o); A.feedAst(d);
    // 55: leaving fades gradually
    const e = Object.assign({}, o, { op: 0 }); await sl(16); A.feedAst(e); const leave = e.op;
    // A fast ordinary movement must not be mistaken for a portal crossing.
    const jumpsBefore = hubR403.jumps;
    const c1 = Object.assign({}, o, { x: 100, y: 100 }); A.feedAst(c1); await sl(16); const c2 = Object.assign({}, o, { x: 700, y: 400 }); A.feedAst(c2);
    const movementJumps = hubR403.jumps - jumpsBefore;
    // Exercise the actual swept traversal, rather than simulating an unrelated position jump.
    localStorage.setItem('hub_r312_tree', JSON.stringify({ p1: 1, p2: 1 }));
    hubR312po.clear(); hubR312po.place('o', 100, 100, 0); hubR312po.place('b', 300, 200, Math.PI / 2);
    const body = { mode: 'fly', kind: 'ast', x: 110, y: 96, vx: 120, vy: 0, rr: 10 };
    const crossed = hubR312po.sweep(body, 90, 96, 0.1);
    const portalJumps = hubR403.jumps - jumpsBefore;
    hubR312po.clear(); hubR312po.place('o', 100, 100); hubR312po.place('b', 300, 200);
    const legacyBody = { mode: 'fly', kind: 'ast', x: 100, y: 100, vx: 120, vy: 0, rr: 10 };
    hubR312po.step(legacyBody, 0.1);
    const legacyJumps = hubR403.jumps - jumpsBefore - portalJumps;
    hubR403.portalExit({ kind: 'ml', vx: 1, vy: 1 }, { x: 500, y: 500 });
    const moonletJumps = hubR403.jumps - jumpsBefore - portalJumps - legacyJumps;
    const cv = document.createElement('canvas'); cv.width = 900; cv.height = 600; const x = cv.getContext('2d'); A.post(x, { x: 712, y: 405, op: 1, gone: false }, new Map(), performance.now(), 20);
    const dd = x.getImageData(0, 0, 900, 600).data; let px = 0; for (let i = 3; i < dd.length; i += 4) if (dd[i] > 8) px++;
    hubR403.off = true; const f = Object.assign({}, o, { op: 0.77 }); A.feedAst(f); const offOp = f.op; hubR403.off = false;
    return { first, second, settled: d.op, leave, movementJumps, crossed, portalJumps, legacyJumps, moonletJumps, px, offOp };
  });
  ok(r.first < 0.5 && r.second > r.first && r.settled > 0.9, 'opacity re-fades in after a pause, then settles at 1', r);
  ok(r.leave > 0.3 && r.leave < 1, 'leaving fades gradually', r);
  ok(r.movementJumps === 0, 'fast movement without a traversal does not create a portal exit', r);
  ok(r.crossed && r.portalJumps === 1 && r.px > 40, 'a real portal traversal starts an exit streak', r);
  ok(r.legacyJumps === 1 && r.moonletJumps === 0, 'legacy asteroid crossings work without adding a moonlet exit mark', r);
  ok(r.offOp === 0.77, 'off flag leaves the value untouched', r);
  const ghost = await p.evaluate(async () => {
    const state = hubR312.shop(); delete state.eq.ast; delete state.eq.mlt; hubR312.shopSave(state);
    await new Promise(resolve => setTimeout(resolve, 650));
    const A = hubR349, originalPost = A.post, moonlet = document.createElement('div');
    document.body.appendChild(moonlet);
    A.feedMl(moonlet, 50, 50, 1, 1, 0);
    A.post = function (ctx) { ctx.fillStyle = '#ff00ff'; ctx.fillRect(1000, 750, 10, 10); };
    A.frame(performance.now());
    const canvas = document.getElementById('r349Fx'), ctx = canvas.getContext('2d');
    const dpr = canvas.width / innerWidth, sample = () => ctx.getImageData(Math.floor(1005 * dpr), Math.floor(755 * dpr), 1, 1).data[3];
    const before = sample();
    A.post = function () {};
    A.feedMl(moonlet, 50, 50, 1, 1, 0); A.frame(performance.now());
    const after = sample();
    A.post = originalPost; moonlet.remove();
    return { before, after };
  });
  ok(ghost.before > 0 && ghost.after === 0, 'default moonlet overlay clears effects outside moonlet bounds', ghost);
  const dbg = await p.evaluate(() => { const s = hubR312.shop(); return typeof s; }); ok(dbg === 'object', 'shop intact');
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
