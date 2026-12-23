// R425: Elite / Legend day ladders
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, A = hubR425, w = document.getElementById('fDay').contentWindow;
      const px = () => { const c = document.getElementById('r425Fx'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return n; };
      const real = w.__r300.dayInfo; o.quiet = A.read().el === 0 && px() === 0;
      w.__r300.dayInfo = () => ({ el: 4, lg: 3, n: 0, hours: {} }); A.refresh(); await sleep(400); o.counts = A.el === 4 && A.lg === 3; o.drawn = px(); w.__r300.dayInfo = () => ({ el: 0, lg: 0, hours: {} }); A.refresh(); await sleep(400); o.gone = px() === 0; w.__r300.dayInfo = real; return o;
    });
    ok(r.quiet && r.counts && r.drawn > 200 && r.gone, t + 'nothing without Elite hours; ladders draw and clear', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
