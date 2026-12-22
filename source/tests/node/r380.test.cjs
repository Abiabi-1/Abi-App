// R380: every asteroid look, when equipped, draws something in the app (before: ~64 older looks such as Aurora were missing from the runtime lookup, the old rock was hidden and nothing was drawn).
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [390, 1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
    const r = await p.evaluate(() => { document.querySelector('#fDay').contentWindow.__r300.points = () => ({ total: 100000 }); const blank = [], dark = []; let n = 0; const ids = hubR312.items.filter(i => i.s === 'ast').map(i => i.id);
      ids.forEach(id => { hubR312.grant(id); hubR312.equip(id); hubR349.feedAst({ x: 150, y: 300, S: 1, op: 1 }); hubR349.frame(); const c = document.querySelector('#r349Fx'); const dd = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 3; i < dd.length; i += 4) if (dd[i] > 40) k++; n++; if (k < 200) blank.push(id + ':' + k); });
      return { n, blank }; });
    ok(r.n >= 70, w + 'px: ' + r.n + ' asteroid looks tried');
    ok(r.blank.length === 0, w + 'px: every equipped asteroid look draws in the app', r.blank.slice(0, 12));
    const vis = await p.evaluate(() => { const low = []; let rimmed = 0; hubR312.items.filter(i => i.s === 'ast').forEach(it => { if (hubR349.darkRock(it.id) > 0) rimmed++; const c = document.createElement('canvas'); c.width = c.height = 80; const x = c.getContext('2d'); hubR349.paint(x, it, 40, 40, 18, 2.0, { c: it.c, T: 0, rot: 0 }); const d = x.getImageData(0, 0, 80, 80).data, ls = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 50) ls.push(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]); ls.sort((a, b) => a - b); const p95 = ls.length ? ls[Math.floor(ls.length * 0.95)] : 0; if (p95 < 45) low.push(it.id + ':' + Math.round(p95)); }); return { low, rimmed }; });
    ok(vis.rimmed >= 10 && vis.rimmed <= 40, w + 'px: ' + vis.rimmed + ' very dark rocks get the rim light', vis.rimmed);
    ok(vis.low.length === 0, w + 'px: no asteroid look is almost black on black (95th percentile brightness at least 45)', vis.low.slice(0, 12));
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 2));
  console.log(fails ? 'FAILS ' + fails : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
})();
