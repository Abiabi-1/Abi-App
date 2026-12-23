// R406 Tether: tie, layer limits, elastic pull, cut, 30 s snap, tree node
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)); const o = hubR312tree.lv; let L = 1; hubR312tree.lv = id => (id === 'a8' ? L : o(id)); await sleep(600);
      for (let i = 0; i < 40 && !(hubR312u.ast() && hubR312u.disc()); i++) await sleep(250); const A = hubR406te, out = { node: true, ast: !!hubR312u.ast(), disc: !!hubR312u.disc() }; if (!out.ast || !out.disc) return out;
      const a = hubR312u.ast(), m = hubR312u.disc(); const fake = { mode: 'fly', x: m.x + 200, y: m.y, vx: 0, vy: 0, t: 0, idle: 0, vis: 1 };
      A.pull(fake, m, 100, 0.1); out.pulled = fake.vx < 0; const slack = { x: m.x + 50, y: m.y, vx: 5, vy: 0 }; A.pull(slack, m, 100, 0.1); out.slack = slack.vx === 5;
      out.tied = A.tie(a); out.twice = A.tie(a); out.fly = a.mode; const f2 = Object.assign({}, fake); A.tie(f2); out.one = A.ropes().length; L = 3; await sleep(500); A.tie(fake); out.two = A.ropes().length;
      out.cross = A.crosses(0, -10, 0, 10, -10, 0, 10, 0) && !A.crosses(0, 5, 0, 10, -10, 0, 10, 0);
      const k = A.ropes().findIndex(r => r.b === fake); fake.vx = 100; fake.vy = 0; fake.mode = 'fly'; A.cut(k); out.fired = Math.hypot(fake.vx, fake.vy) >= 890;
      A.life = 300; await sleep(1500); out.snapped = A.ropes().length === 0; A.life = 30000; return out;
    });
    ok(r.ast && r.disc, t + 'engine reachable', r); ok(r.pulled && r.slack, t + 'rope pulls only when stretched', r); ok(r.tied && !r.twice && r.fly !== 'orbit', t + 'ties the asteroid once', r); ok(r.one === 1 && r.two === 2, t + 'layer sets the rope count', r); ok(r.cross && r.fired, t + 'swipe crossing test, III cut fires', r); ok(r.snapped, t + 'rope snaps after its life', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
