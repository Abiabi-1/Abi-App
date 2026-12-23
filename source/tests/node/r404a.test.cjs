// R404q: lasso aim
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const L = hubR404ls, out = {}, calls = []; const toward = (m, x, y, sp) => calls.push([m.id, Math.round(x - m.x), Math.round(y - m.y), Math.round(sp)]);
    const ms = [{ id: 'a', x: 100, y: 100 }, { id: 'b', x: 200, y: 100 }, { id: 'c', x: 300, y: 100 }];
    out.hold = L.hold(ms, toward); out.st = L.state() && L.state().n;
    out.tg = L.toggle(205, 98); out.afterTg = L.state().n; out.miss = L.toggle(900, 900);
    const c = document.createElement('canvas'); c.width = 500; c.height = 300; const cx = c.getContext('2d'); out.n = L.draw(cx, ms.slice(0, 2), { x0: 50, y0: 200, x1: 150, y1: 180 });
    out.sent = L.release(120, 0); out.after = L.state(); out.dirs = calls.map(v => [v[0], v[1], v[2]]); out.sp = calls.map(v => v[3]);
    calls.length = 0; L.hold(ms.slice(0, 2), toward); out.tap = L.release(2, 1); out.tapSent = out.tap; L.cancel();
    L.off = true; out.off = L.hold(ms, toward); L.off = false; return out;
  });
  ok(r.hold === true && r.st === 3, 'loop group is held', r);
  ok(r.tg === true && r.afterTg === 2 && r.miss === false, 'tap removes one moonlet from the group, a miss changes nothing', r);
  ok(r.n === 3, 'rings + aim arrow draw', r.n);
  ok(r.sent === 2 && r.dirs.every(d => d[1] === 1000 && d[2] === 0) && r.sp[0] === 720, 'drag sends the rest along the drag direction, speed from length', { sent: r.sent, dirs: r.dirs, sp: r.sp });
  ok(r.after === null && r.tapSent >= 0, 'hold ends after release', r.after);
  ok(r.off === false, 'off flag falls back to the old fling');
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
