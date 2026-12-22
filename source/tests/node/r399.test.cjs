// R399: asteroid / moonlet meeting glow (brief 86) drawn through the post hook.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = 300; cv.height = 200; const x = cv.getContext('2d'); const px = () => { const d = x.getImageData(0, 0, 300, 200).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 6) n++; return n; };
    const el = document.createElement('i'), ml = new Map(); const ast = { x: 100, y: 100, S: 1, op: 1, at: 0 };
    ml.set(el, { x: 140, y: 100, sc: 1, op: 1 }); hubR349.post(x, ast, ml, 1, 22); const near = px();
    x.clearRect(0, 0, 300, 200); ml.set(el, { x: 280, y: 100, sc: 1, op: 1 }); hubR349.post(x, ast, ml, 2, 22); const far = px();
    hubR399.off = true; x.clearRect(0, 0, 300, 200); ml.set(el, { x: 140, y: 100, sc: 1, op: 1 }); hubR349.post(x, ast, ml, 3, 22); const off = px();
    return { near, far, off };
  });
  ok(r.near > 200, 'glow appears when the asteroid is near a moonlet', r); ok(r.far === 0, 'nothing when far apart', r); ok(r.off === 0, 'off flag switches it off', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
