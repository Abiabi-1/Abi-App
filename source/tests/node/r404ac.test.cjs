// R404x: collapse burst preview
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const X = hubR404cb, out = {}, now = performance.now(); const h2 = { x: 400, y: 300, t: now, dur: 8000, reach: 280, l: 2, done: false };
    const g = X.arrows(h2, now + 1000); out.n = g.arrows.length; out.R = g.R; out.out = g.arrows.every(r => Math.hypot(r.x1 - 400, r.y1 - 300) > Math.hypot(r.x0 - 400, r.y0 - 300));
    out.l1 = X.arrows({ ...h2, l: 1 }, now); out.done = X.arrows({ ...h2, done: true }, now);
    const c = document.createElement('canvas'); c.width = 1000; c.height = 700; const cx = c.getContext('2d'); out.drawn = X.draw(cx, h2, now + 500, '255,170,120');
    const px = cx.getImageData(0, 0, 1000, 700).data; let k = 0; for (let i = 3; i < px.length; i += 4) if (px[i]) k++; out.px = k > 200; out.none = X.draw(cx, { ...h2, l: 1 }, now, '1,1,1');
    X.off = true; return out;
  });
  ok(r.n === 8 && r.R === 392 && r.out, '8 arrows pointing away, ring at 1.4 x reach', r);
  ok(r.l1 === null && r.done === null && r.none === 0, 'nothing at Collapse I or after the hole is done', r);
  ok(r.drawn === 8 && r.px, 'draws pixels', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
