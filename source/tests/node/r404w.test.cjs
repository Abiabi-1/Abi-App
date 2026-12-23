// R404g: world marks (cross-section labels, mirror, reverse flow, mothership, lasso, twins)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const A = hubR404w, px = (fn) => { const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const x = cv.getContext('2d'); const n = fn(x); const d = x.getImageData(0, 0, cv.width, cv.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) c++; return { n, c }; };
      const pairs = [{ o: { x: 100, y: 150, ang: 0, s: 'day' }, b: { x: 300, y: 200, ang: 1, s: 'deals', big: 1 } }, { o: { x: 200, y: 400, ang: .5, s: 'day' } }];
      const lv = { p3: 1, p8: 1, p10: 1, p11: 1 }, all = px(x => A.portals(x, pairs, lv)), none = px(x => A.portals(x, pairs, { p3: 0, p8: 0, p10: 0, p11: 0 })), mir = px(x => A.portals(x, [pairs[1]], { p11: 1 })), rev = px(x => A.portals(x, [pairs[0]], { p10: 1 }));
      const poly = [{ x: 0, y: 0 }, { x: 200, y: 0 }, { x: 200, y: 200 }, { x: 0, y: 200 }], las = px(x => A.lasso(x, poly, [{ x: 50, y: 50 }, { x: 150, y: 120 }, { x: 400, y: 400 }]));
      const tw = px(x => A.twins(x, { x: 100, y: 100 }, [{ x: 200, y: 200 }, { x: 300, y: 120 }]));
      A.off = true; const off = px(x => A.portals(x, pairs, lv)).c + px(x => A.twins(x, { x: 1, y: 1 }, [{ x: 9, y: 9 }])).c; A.off = false;
      return { all, none, mir, rev, las, tw, off, e1: typeof hubR312mx.lassoPts, e2: typeof hubR312tw.list };
    });
    ok(r.all.n >= 6 && r.all.c > 300 && r.none.n === 0, vp.width + ' portal marks follow learned skills', { all: r.all, none: r.none });
    ok(r.mir.n === 1 && r.mir.c > 40, vp.width + ' mirror bar only on the unpaired portal', r.mir);
    ok(r.rev.n === 2 && r.rev.c > 60, vp.width + ' reverse flow: in + out lines on both ends of a pair', r.rev);
    ok(r.las.n === 2, vp.width + ' lasso rings only moonlets inside the loop', r.las);
    ok(r.tw.n === 2 && r.tw.c > 40, vp.width + ' twin links + meeting dots', r.tw);
    ok(r.off === 0 && r.e1 === 'function' && r.e2 === 'function', vp.width + ' off flag draws nothing; exports exist', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
