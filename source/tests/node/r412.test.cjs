// R412: Cargo bay, Pilot, Gravity assist
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    await p.evaluate(() => { window.__L = { r7: 0, r8: 0, r9: 0 }; const o = hubR312u.lv; hubR312u.lv = id => (id in __L ? __L[id] : o(id)); window.__n = []; hubR269a.launch = (bd, vx, vy) => __n.push([bd.kind, vx, vy]); hubR412.chips(); });
    const off = await p.evaluate(() => !document.getElementById('r412Cargo') && !document.getElementById('r412Pilot') && !hubR412.pilot() && !hubR412.assist(0));
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, A = hubR412; __L = { r7: 1, r8: 1, r9: 1 }; A.chips(); o.chips = !!document.getElementById('r412Cargo') && !!document.getElementById('r412Pilot');
      o.one = A.sel().length === 1; document.getElementById('r412Cargo').click(); o.pick = A.sel()[0] === 'meteors'; __L.r7 = 2; o.two = A.pick().length === 2 && A.sel().length === 2;
      __n.length = 0; A.fire('blast'); o.blast = __n.length >= 1 && A.fxn() >= 1;
      __n.length = 0; o.assist = A.assist(0) && __n.length === 1 && Math.abs(Math.hypot(__n[0][1], __n[0][2]) - 850) < 1;
      __L.r9 = 3; __n.length = 0; A.assist(0); await sleep(2200); o.chain = __n.filter(x => x[0] === 'ast').length === 3;
      __L.r8 = 3; o.pilot = A.pilot() && A.pilots().length === 2 && !A.pilot(); const q = A.pilots()[0]; const y0 = q.y; A.point(q.x, q.y - 300); A.stepPilot(q, 0.1, q.t + 100); o.steer = q.y < y0 - 30; o.ends = A.stepPilot(q, 0.016, q.t + 5100) === false;
      await sleep(5600); o.gone = A.pilots().length === 0; return o;
    });
    ok(off, t + 'nothing without the skills', off); ok(r.chips && r.one && r.pick && r.two && r.blast, t + 'cargo: pick, two payloads, blast', r); ok(r.assist && r.chain, t + 'assist: one fling, chain of three', r); ok(r.pilot && r.steer && r.ends && r.gone, t + 'pilot: two rockets, steered, ends after 5 s', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
