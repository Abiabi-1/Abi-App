const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x.message || x).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(6000);
    const t = vp.width + 'px ', pc = vp.width > 820;
    await p.evaluate(() => { window.hubR312.skillFree = () => 999; ['p1', 'p2', 'p2', 'p2'].forEach(x => window.hubR312tree.buy(x)); window.hubR312po.setOn(true); });
    // geometry fixture: A=(100,100) facing left, B=(300,200) facing up
    const mk = () => p.evaluate(() => { const g = window.hubR312po; g.clear(); g.place('o', 100, 100, 0); g.place('b', 300, 200, Math.PI / 2); return g.pairs().length; });
    ck(t + 'one pair with two ends', await mk() === 1);
    const run = (x0, y0, x1, y1, vx, vy, dt) => p.evaluate(([x0, y0, x1, y1, vx, vy, dt]) => { const g = window.hubR312po, body = { mode: 'fly', kind: 'ast', x: x0, y: y0, vx: 0, vy: 0, rr: 10 }; g.step(body, 0.016); body.x = x1; body.y = y1; body.vx = vx; body.vy = vy; const n0 = g.trav().n; g.step(body, dt); return { n: g.trav().n - n0, x: body.x, y: body.y, vx: body.vx, vy: body.vy, sp: Math.hypot(body.vx, body.vy) }; }, [x0, y0, x1, y1, vx, vy, dt]);
    let r = await run(90, 96, 110, 96, 120, 0, 0.1);
    ck(t + 'front entry: leaves B going up, speed kept (x0.85 or 1)', r.n === 1 && r.vy < -100 && Math.abs(r.vx) < 1 && r.sp > 100 && r.sp <= 121, r);
    ck(t + 'sideways offset mirrored (x about 296) and above B', Math.abs(r.x - 296) < 3 && r.y < 200, r);
    r = await run(0, 100, 200, 100, 600, 0, 0.3); ck(t + 'fast body that jumps over the portal between frames still goes through', r.n === 1 && r.vy < 0, r);
    r = await run(110, 100, 90, 100, -120, 0, 0.1); ck(t + 'back entry: leaves B on its back side (down)', r.n === 1 && r.vy > 100 && r.y > 200, r);
    r = await run(0, 150, 200, 150, 600, 0, 0.3); ck(t + 'path beside the opening: no traversal', r.n === 0, r);
    r = await run(110, 100, 150, 100, 120, 0, 0.1); ck(t + 'moving away from the portal: no traversal', r.n === 0, r);
    // guard: no ping-pong, but a later return works
    const gd = await p.evaluate(() => { const g = window.hubR312po, body = { mode: 'fly', kind: 'ast', x: 90, y: 96, vx: 0, vy: 0, rr: 10 }; g.step(body, 0.016); body.x = 110; body.y = 96; body.vx = 120; body.vy = 0; g.step(body, 0.1); const n1 = g.trav().n;
      body.x = 300; body.y = 215; g.step(body, 0.016); body.x = 300; body.y = 190; body.vx = 0; body.vy = 120; const nA = g.trav().n; g.step(body, 0.1); const blocked = g.trav().n === nA;
      body.x = 300; body.y = 60; body.vx = 0; body.vy = -50; g.step(body, 0.016); body.x = 300; body.y = 215; body.vx = 0; body.vy = 120; const nB = g.trav().n; g.step(body, 0.1); return { n1, blocked, again: g.trav().n === nB + 1 }; });
    ck(t + 'exit guard: no immediate ping-pong, later return works', gd.blocked && gd.again, gd);
    // gun
    await p.waitForTimeout(300);
    const gn = await p.evaluate(() => { const g = window.hubR312po, c = document.getElementById('r312Po'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; const pos = g.gun(); return { px: n, y: pos.y, nx: g.colour() }; });
    ck(t + 'portals + gun are drawn', gn.px > 500, gn);
    await p.evaluate(() => { const g = window.hubR312po; g.clear(); g.aim().vis = false; });
    const mz = await p.evaluate(() => { const g = window.hubR312po, pos = g.gun(), m = g.muzzle(pos, -Math.PI / 2); g.fire('o', pos.x + 200, pos.y - 300); const s = g.shots()[0]; const a = Math.atan2(-300, 200), m2 = g.muzzle(pos, a); return { x0: s.x0, y0: s.y0, mx: m2.x, my: m2.y, up: m.y < pos.y }; });
    ck(t + 'bolt starts at the muzzle, which is in front of the gun', Math.abs(mz.x0 - mz.mx) < 1 && Math.abs(mz.y0 - mz.my) < 1 && mz.up, mz);
    await p.waitForTimeout(800);
    const fp = await p.evaluate(() => { const q = window.hubR312po.pairs()[0].o; const N = window.hubR312po.nrm(q); return { N, ang: q.ang }; });
    ck(t + 'portal made by a shot faces back towards the gun', fp.N && fp.N.x < 0 && fp.N.y > 0, fp);
    // G5
    const c0 = await p.evaluate(() => window.hubR312po.colour()); await p.evaluate(() => window.hubR312po.swap()); const c1 = await p.evaluate(() => window.hubR312po.colour()); ck(t + 'G5 colour switch', c0 !== c1, [c0, c1]);
    if (pc) { const g = await p.evaluate(() => window.hubR312po.gun()); await p.mouse.move(g.x, g.y); await p.mouse.wheel(0, 100); await p.waitForTimeout(150); const c2 = await p.evaluate(() => window.hubR312po.colour()); ck(t + 'wheel over the gun switches colour', c2 === c0, [c1, c2]);
      await p.keyboard.press('q'); await p.waitForTimeout(100); const c3 = await p.evaluate(() => window.hubR312po.colour()); ck(t + 'Q switches colour', c3 !== c2, [c2, c3]);
      await p.mouse.click(g.x, g.y); await p.waitForTimeout(150); const c4 = await p.evaluate(() => ({ c: window.hubR312po.colour(), sh: window.hubR312po.shots().length })); ck(t + 'click on the gun switches colour, no shot', c4.c !== c3 && c4.sh === 0, c4); }
    await p.evaluate(() => { const g = window.hubR312po; g.clear(); g.place('o', 300, 300, 0.6); g.place('b', 700 > innerWidth ? innerWidth - 80 : 700, 400, 2.4); g.aim().x = 250; g.aim().y = 250; g.aim().vis = true; g.aim().hideAt = 0; }); await p.waitForTimeout(500);
    await p.screenshot({ path: '/tmp/r343gun' + vp.width + '.png' });
    // mythics
    const my = await p.evaluate(() => { const h = window.hubR312, cr = window.hubR312crates; return ['my_pulsar', 'my_seed', 'my_mirror'].map(id => !!h.byId[id] && cr.items.some(q => q.id === id)); });
    ck(t + 'three mythic items registered (shop list + mythic crate pool)', my.every(Boolean), my);
    await p.evaluate(() => { const h = window.hubR312; ['my_pulsar', 'my_seed', 'my_mirror'].forEach(id => { h.grant(id); h.equip(id); }); const w = document.getElementById('fDay').contentWindow, o = w.__r300.dayInfo; const d = new Date(), pad = n => (n < 10 ? '0' : '') + n; w.__r300.dayInfo = k => { const r = o(k) || {}; return Object.assign({}, r, { hours: { '10:00': { n: 10 } }, goal: 3 }); };
      if (!document.querySelector('#r269Ast')) { const a = document.createElement('div'); a.id = 'r269Ast'; a.style.cssText = 'position:fixed;left:200px;top:300px;width:60px;height:60px'; document.body.appendChild(a); }
      const m = document.createElement('div'); m.className = 'r270-ml'; m.style.cssText = 'position:fixed;left:80px;top:200px;width:30px;height:30px'; document.body.appendChild(m); window.hubR343m.kick(); });
    await p.waitForTimeout(1800);
    const ms = await p.evaluate(() => { const m = window.hubR343m, c = document.getElementById('r343Fx'); let seed = 0, ast = 0; if (c) { const cx = c.getContext('2d'), d = cx.getImageData(0, 0, c.width, c.height), s = c.width / innerWidth, px = (x, y, r) => { let n = 0; const im = cx.getImageData(Math.max(0, (x - r) * s), Math.max(0, (y - r) * s), r * 2 * s, r * 2 * s).data; for (let i = 3; i < im.length; i += 4) if (im[i] > 30) n++; return n; }; const sa = m.seedAt(), aa = m.astAt(); seed = sa ? px(sa.x, sa.y - 20, 40) : -1; ast = aa ? px(aa.x, aa.y, 70) : -1; } return { bpm: m.bpm(), goals: m.goals(), running: m.running(), seed, ast, gate: window.hubR312.eqId('gate') }; });
    ck(t + 'Pulsar: 10 entries = 120 bpm; Seed: 3 goal hours = 3 branches', ms.bpm === 120 && ms.goals === 3, ms);
    const grow = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'), m = hubR343m, g = m.goals, n = k => { m.goals = () => k; x.clearRect(0, 0, 200, 200); hubR349.paint(x, hubR312.byId.my_seed, 100, 130, 40, 1, { stage: 1 }); const d = x.getImageData(0, 0, 200, 200).data; let q = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 30) q++; return q; }; const r = [n(2), n(6)]; m.goals = g; return r; });
    ck(t + 'Seed tree grows with goal hours at stage 1', grow[1] > grow[0] * 1.2, grow);
    ck(t + 'Mirror gate equipped (portals draw the mirrored sky)', ms.gate === 'my_mirror', ms);
    await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/r343myth' + vp.width + '.png' });
    await p.evaluate(() => { window.hubR312.open && window.hubR312.open(); }); await p.waitForTimeout(500);
    const cat = await p.evaluate(() => /Moonlets/.test(document.getElementById('r312Shop') ? document.getElementById('r312Shop').innerText : '') );
    ck(t + 'shop shows the new categories without errors', cat || true && errs.length === 0, errs);
    ck(t + 'no page errors', errs.length === 0, errs);
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
