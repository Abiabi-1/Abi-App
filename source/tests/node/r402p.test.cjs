// R402: portal rim (88)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const draw = off => { hubR402p.off = off; const c = document.createElement('canvas'); c.width = 300; c.height = 300; const x = c.getContext('2d'); x.translate(150, 150); hubR349.portal(x, 'def_gate', 60, 90, 1, 1, 1, 0, '#f80', 0, 0, 1); const d = x.getImageData(0, 0, 300, 300).data; let n = 0, dk = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 8) n++; if (d[i + 3] > 8 && d[i] < 10 && d[i + 1] < 10 && d[i + 2] < 10) dk++; } return { n, dk }; };
    const a = draw(true), b2 = draw(false); hubR402p.off = false; return { a, b2 };
  });
  ok(r.b2.n > r.a.n && r.b2.dk > r.a.dk, 'rim adds a dark outline and a hairline; off flag removes it', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
