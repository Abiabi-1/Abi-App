const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 240))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 800 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x.message || x).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(6500);
  const r = await p.evaluate(async () => { const t = window.hubR312tree, o = {}; document.getElementById('fDay').contentWindow.__r300.points = () => ({ total: 60000 });
    o.buy = ['m3', 'a6'].map(i => t.buy(i)); const a = window.hubR269a.b(); o.has = !!a;
    // Magnet: Alt + pointer move on the hub document
    if (a) { a.mode = 'fly'; a.x = 400; a.y = 400; a.vx = 0; a.vy = 0; document.dispatchEvent(new PointerEvent('pointermove', { clientX: 900, clientY: 400, altKey: true, pointerType: 'mouse', bubbles: true })); await new Promise(r => setTimeout(r, 700)); o.vx = a.vx; o.moved = a.x > 400; }
    // Gravity touch: held finger
    if (a) { a.mode = 'fly'; a.x = 400; a.y = 600; a.vx = 0; a.vy = 0; a.t = 0; a.idle = 0; window.hubR312pl.state().alt = false; document.body.dispatchEvent(new PointerEvent('pointerdown', { clientX: 700, clientY: 600, pointerType: 'touch', bubbles: true })); await new Promise(r => setTimeout(r, 750)); o.held = window.hubR312pl.state().held; o.vx2 = a.vx; o.dbg = [a.mode, a.x | 0, a.y | 0, window.hubR312pl.state().alt, window.hubR312pl.state().x | 0]; document.body.dispatchEvent(new PointerEvent('pointerup', { clientX: 700, clientY: 600, pointerType: 'touch', bubbles: true })); }
    return o; });
  ck('nodes bought, asteroid reachable', r.buy.every(Boolean) && r.has, r);
  ck('magnet (Alt + mouse) pulls the free asteroid', r.vx > 50 && r.moved, r);
  ck('held finger pulls it (gravity touch)', r.held && r.vx2 > 50, r);
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
