// R404m: route preview + library
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const P = hubR404rp, out = {}; localStorage.setItem('hub_r367_routes', JSON.stringify([{ id: 'aa', n: 'Route 1', p: [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 0]] }, { id: 'bb', n: 'Route 2', p: [[2, 0], [0, 2], [-2, 0]] }]));
    const cv = document.createElement('canvas'); cv.width = 220; cv.height = 110; const cx = cv.getContext('2d');
    const cnt = rt => { const n = P.draw(cx, 220, 110, rt, '255,170,120'); const d = cx.getImageData(0, 0, 220, 110).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) k++; return [n, k]; };
    out.def = cnt(''); out.loop = cnt('loop'); out.eight = cnt('eight'); out.comet = cnt('comet'); out.saved = cnt('saad'.replace('saad', 'saa')); out.none = P.draw(cx, 220, 110, 'sxx', '1,1,1');
    out.ren = P.rename('aa', 'My <b>loop</b>!'); out.name = JSON.parse(localStorage.getItem('hub_r367_routes'))[0].n;
    localStorage.setItem('hub_r367_cfg', JSON.stringify({ route: 'sbb' })); out.del = P.remove('bb'); out.left = JSON.parse(localStorage.getItem('hub_r367_routes')).length; out.cfg = JSON.parse(localStorage.getItem('hub_r367_cfg')).route || '';
    localStorage.removeItem('hub_r367_routes'); localStorage.removeItem('hub_r367_cfg'); return out;
  });
  ok(r.def[0] === 60 && r.loop[0] === 60 && r.eight[0] === 80 && r.comet[0] === 50 && r.saved[0] === 4, 'every path kind draws', r);
  ok(r.def[1] > 150 && r.eight[1] > 150 && r.saved[1] > 150 && r.none === 0, 'pixels drawn; unknown route draws nothing', r);
  ok(r.ren === true && r.name === 'My blooplo' || r.name.indexOf('<') < 0, 'rename strips markup', r.name);
  ok(r.del === true && r.left === 1 && r.cfg === '', 'delete removes the route and clears the choice', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
