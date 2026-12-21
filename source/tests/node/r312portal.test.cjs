const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 220))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x.message || x).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(6000);
    const t = vp.width + 'px ';
    await p.evaluate(() => { document.getElementById('fDay').contentWindow.__r300.points = () => ({ total: 6000 }); });
    const a = await p.evaluate(() => { const g = window.hubR312po; const before = g.max(); window.hubR312tree.buy('p1'); window.hubR312tree.buy('p2'); g.repaint(); localStorage.setItem('hub_r312_pg', '1'); return { before, after: g.max(), on: g.on() }; });
    ck(t + 'gun locked until learned, 1 pair after layer I', a.before === 0 && a.after === 1 && a.on, a);
    await p.waitForTimeout(300);
    ck(t + 'equip icon visible', await p.evaluate(() => getComputedStyle(document.getElementById('r312Pg')).display !== 'none'));
    if (vp.width > 820) {
      await p.mouse.click(300, 300, { button: 'right' }); await p.keyboard.down('Shift'); await p.mouse.click(900, 500, { button: 'right' }); await p.keyboard.up('Shift');
    } else {
      const tap = (x, y) => p.evaluate(([x, y]) => { const o = { pointerType: 'touch', clientX: x, clientY: y, bubbles: true }; document.body.dispatchEvent(new PointerEvent('pointerdown', o)); document.body.dispatchEvent(new PointerEvent('pointerup', o)); }, [x, y]);
      await tap(100, 300); await p.waitForTimeout(450); await tap(300, 500);
    }
    await p.waitForTimeout(800);   // R341: the bolt flies to the aimed point first
    const pr = await p.evaluate(() => window.hubR312po.pairs().map(q => ({ o: !!q.o, b: !!q.b })));
    ck(t + 'orange then blue placed as one pair', pr.length === 1 && pr[0].o && pr[0].b, pr);
    const tel = await p.evaluate(() => { const q = window.hubR312po.pairs()[0]; q.o.ang = 0; q.b.ang = Math.PI; const body = { mode: 'fly', kind: 'ast', x: q.o.x - 30, y: q.o.y, vx: 0, vy: 0, rr: 20 }; window.hubR312po.step(body, 0.016); body.x = q.o.x + 10; body.vx = 600; window.hubR312po.step(body, 0.016); return { dx: Math.hypot(body.x - q.b.x, body.y - q.b.y), R: 34 + 10 + 6, vx: body.vx }; });
    ck(t + 'asteroid entering orange leaves blue, speed damped x0.85 on layer I', tel.dx < tel.R + 1 && Math.abs(tel.vx - 510) < 1, tel);
    await p.evaluate(() => window.hubR312po.place('o', 500, 200)); 
    const third = await p.evaluate(() => { const q = window.hubR312po.pairs(); return { n: q.length, ox: q[0].o.x, ok: q[0].o.x === 500 }; });
    ck(t + 'third placement replaces the first (orange)', third.n === 1 && third.ok, third);
    await p.evaluate(() => { window.hubR312tree.buy('p2'); window.hubR312tree.buy('p2'); });
    const keep = await p.evaluate(() => { const q = window.hubR312po.pairs()[0], body = { mode: 'fly', kind: 'ast', x: q.b.x, y: q.b.y, vx: 0, vy: -800, rr: 20 }; window.hubR312po.step(body, 0.016); return body.vy; });
    ck(t + 'p2 layer III keeps speed', keep === -800, keep);
    await p.evaluate(() => window.hubR312po.setOn(false)); await p.mouse.click(600, 400, { button: 'right' }).catch(() => {});
    ck(t + 'unequipped: no placing', await p.evaluate(() => window.hubR312po.pairs().length === 1));
    await p.screenshot({ path: '/tmp/portal' + vp.width + '.png' });
    ck(t + 'no page errors', errs.length === 0, errs);
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
