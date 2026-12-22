// R404e: portal chain numerals + collapse countdown
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const A = hubR404o, px = (fn) => { const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const x = cv.getContext('2d'); const n = fn(x); const d = x.getImageData(0, 0, cv.width, cv.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) c++; return { n, c }; };
      const pairs = [{ o: { x: 60, y: 100 }, b: { x: 200, y: 140 } }, { o: { x: 100, y: 300 }, b: { x: 240, y: 320 } }, { o: { x: 120, y: 500 } }];
      const ch = px(x => A.chain(x, pairs)), one = px(x => A.chain(x, [pairs[0]]));
      const now = 10000, hs = [{ x: 150, y: 150, t: 9000, dur: 8000, reach: 200 }, { x: 300, y: 300, t: 0, dur: 8000, reach: 200 }, { x: 50, y: 50, t: 9000, dur: 8000, done: true }];
      const hl = px(x => A.holes(x, hs, now));
      A.off = true; const off = px(x => A.chain(x, pairs)).c + px(x => A.holes(x, hs, now)).c; A.off = false;
      return { ch, one, hl, off };
    });
    ok(r.ch.n === 4 && r.ch.c > 100, vp.width + ' numerals on both ends of each complete pair, none for the half pair', r.ch);
    ok(r.one.n === 0, vp.width + ' no numerals for a single pair', r.one);
    ok(r.hl.n === 1 && r.hl.c > 100, vp.width + ' countdown only for live holes (expired / done skipped)', r.hl);
    ok(r.off === 0, vp.width + ' off flag draws nothing');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
