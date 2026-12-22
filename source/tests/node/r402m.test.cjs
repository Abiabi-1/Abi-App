// R402: look motion 150-155
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const px = (fn) => { const c = document.createElement('canvas'); c.width = 240; c.height = 240; const x = c.getContext('2d'); fn(x); const d = x.getImageData(0, 0, 240, 240).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 10) n++; return n; };
    const out = {};
    ['sr_storm', 'sr_eclipse', 'sr_bloom', 'sr_glacier'].forEach(id => { const it = hubR312.byId[id]; const f = off => { hubR402m.off = off; return px(x => hubR349.paint(x, it, 120, 120, 40, 1.3, {})); }; out[id] = [f(true), f(false)]; });
    ['sr_comet', 'sr_twinflare'].forEach(id => { const f = off => { hubR402m.off = off; return px(x => { x.translate(60, 20); x.scale(2, 2); hubR349.flame(x, id, 30, 1, {}); }); }; out[id] = [f(true), f(false)]; });
    hubR402m.off = false; return out;
  });
  Object.keys(r).forEach(id => ok(r[id][1] > r[id][0], id + ' draws extra with the layer on', r[id]));
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
