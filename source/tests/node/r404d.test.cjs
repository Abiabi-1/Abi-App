// R404d: deflector contact + reflection marks
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const A = hubR404d, px = (fn) => { const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const x = cv.getContext('2d'); const n = fn(x); const d = x.getImageData(0, 0, cv.width, cv.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) c++; return { n, c }; };
      const h = { px: 200, py: 200, cx: 215, cy: 190, mx: 185, my: 210, vx: 300, vy: -100 };
      const e = px(x => A.draw(x, h, .1)), l = px(x => A.draw(x, h, .8)), gone = px(x => A.draw(x, h, 1));
      hubR312u.lv = id => id === 'm6' ? 1 : 0; const before = A.n;
      const a = hubR312u.ast(); const live = { tried: !!a };
      if (a) { a.mode = 'fly'; a.x = 300; a.y = 300; a.vx = 200; a.vy = 0; try { hubR269a.ringMl({ x: 330, y: 300 }); } catch (e) {} }
      const after = A.n; A.off = true; const off = px(x => A.draw(x, h, .1)).c; A.off = false;
      return { e, l, gone, before, after, off, live };
    });
    ok(r.e.c > 80 && r.l.c > 0 && r.gone.c === 0, vp.width + ' flash + outgoing line draw and fade out', r);
    ok(r.after === r.before + 1 || !r.live.tried, vp.width + ' ringMl near a flying asteroid records a contact', r);
    ok(r.off === 0, vp.width + ' off flag draws nothing');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
