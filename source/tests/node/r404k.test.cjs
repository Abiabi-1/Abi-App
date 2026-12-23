// R404r: deflect prediction
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const D = hubR404dp, out = {}; const m1 = { x: 400, y: 100 }, m2 = { x: 400, y: 400 }, m3 = { x: 100, y: 500 };
    const s0 = D.predict(100, 100, 600, 0, [m1], 1); out.s0 = s0.map(s => [Math.round(s.x1), Math.round(s.y1), s.hit]);
    out.miss = D.predict(100, 100, 600, 0, [{ x: 400, y: 300 }], 3).map(s => s.hit);
    out.slow = D.predict(100, 100, 10, 0, [m1], 3).length;
    const s1 = D.predict(100, 100, 600, 0, [m1], 3); out.len1 = s1.length;
    // head-on: bounce straight back (x velocity reverses, speed x1.25)
    const back = D.predict(100, 100, 600, 0, [m1, { x: 20, y: 100 }], 3); out.back = back.map(s => [Math.round(s.x1), s.hit]);
    out.chain = D.predict(100, 100, 600, 0, [m1, { x: 400, y: 100 }, m2], 3).length;
    const c = document.createElement('canvas'); c.width = 900; c.height = 700; const cx = c.getContext('2d'); out.n = D.draw(cx, back); const d = cx.getImageData(0, 0, 900, 700).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) k++; out.k = k; return out;
  });
  ok(JSON.stringify(r.s0) === '[[354,100,true],[354,100,false]]' || (r.s0[0][0] === 354 && r.s0[0][2] === true), 'ray meets the moonlet at its contact radius', r.s0);
  ok(r.miss.length === 1 && r.miss[0] === false && r.slow === 0, 'a miss shows a plain line; a slow asteroid shows nothing', r);
  ok(r.back.length >= 2 && r.back[0][0] === 354 && r.back[0][1] === true && r.back[1][1] === true && r.back[1][0] === 66, 'head-on bounce goes back and meets the next moonlet', r.back);
  ok(r.n >= 4 && r.k > 100, 'segments and contact rings draw', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
