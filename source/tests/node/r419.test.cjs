// R419: assist add-ons, Singularity, Orbit lanes
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, T = hubR312tree, A = hubR419, U = hubR312u;
      window.__r337off = 0; localStorage.removeItem('hub_r312_tree'); o.req = ['r10', 'r11', 'r12', 'm10'].every(i => !!T.need(i)); window.__r337off = 1;
      let on = false; const lv = id => (on && ['r10', 'r11', 'r12', 'r13', 'm10', 'm11', 'a9', 'a8', 'r9'].includes(id) ? 3 : 0); T.lv = lv; await sleep(600);
      o.off = !A.make() && A.extras().length === 0 && !A.apart({ kind: 'ml' }, {}); on = true; await sleep(600);
      const ast = U.ast(); o.ast = !!ast; o.make = A.make() && !!A.here() && A.days().length === 1;
      const h = A.here(), body = { mode: 'fly', x: h.fx * innerWidth + 120, y: h.fy * innerHeight, vx: 0, vy: 0, t: 0 }, ms0 = U.mls; U.mls = () => [body]; A.stepHole(0.1, performance.now()); o.pull = body.vx < 0;
      const a2 = { kind: 'ml' }, b2 = { kind: 'ml' }; U.mls = () => [a2, b2]; await sleep(500); o.lanes = A.apart(a2, b2) && !A.apart(a2, a2); const l0 = A.laneOf(a2); A.shift(); o.shift = A.laneOf(a2) !== l0;
      U.mls = ms0; o.ex = A.extras(); await sleep(1200); o.chips = !!document.getElementById('r419Sing') && !!document.getElementById('r419Lane'); return o;
    });
    ok(r.req, t + 'joint skills lock until the named skills are learned', r); ok(r.off && r.make && r.pull, t + 'singularity lasts today and pulls', r); ok(r.lanes && r.shift, t + 'lanes pass and shift', r); ok(r.ast && Array.isArray(r.ex), t + 'assist add-ons run', r); ok(r.chips, t + 'chips shown', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
