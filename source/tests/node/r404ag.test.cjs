// R404ab: audit by assertion for shop items 17, 24, 54 (no pictures viewed)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const out = { threw: [], blank: [] }, items = hubR312.items, c = document.createElement('canvas'); c.width = 120; c.height = 120; const x = c.getContext('2d');
    const run = tag => items.forEach(it => { try { x.clearRect(0, 0, 120, 120); hubR349.paint(x, it, 60, 60, 40, 1200, { rot: 0, T: 0 }); const d = x.getImageData(0, 0, 120, 120).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; if (!n && !/^(ttl|thm|abl)/.test(it.s)) out.blank.push(tag + ':' + it.id); } catch (e) { out.threw.push(tag + ':' + it.id + ':' + String(e).slice(0, 60)); } });
    run('one');
    try { hubPalette.custom && hubPalette.custom({ h: 200, s: 70, l: 55 }); } catch (e) {}
    document.documentElement.setAttribute('data-grad', '1'); run('two'); document.documentElement.removeAttribute('data-grad');
    out.n = items.length; out.asm = typeof (hubR349.asm) === 'function' || typeof hubR349.asm === 'object';
    const zs = {}; document.querySelectorAll('canvas[id^="r404"],canvas[id^="r312"],canvas[id^="r349"],canvas[id^="r401"]').forEach(e => { zs[e.id] = +getComputedStyle(e).zIndex || 0; });
    out.zmax = Math.max(0, ...Object.values(zs)); out.nz = Object.keys(zs).length; const L = document.getElementById('r270Lay'); out.lay = L ? +getComputedStyle(L).zIndex || 0 : null; return out;
  });
  ok(r.threw.length === 0, 'every item paints without error in one-colour and two-colour mode (' + r.n + ' items x 2)', r.threw.slice(0, 5));
  ok(r.blank.length === 0, 'no item paints a blank picture', r.blank.slice(0, 8));
  ok(r.zmax <= 7 && r.nz >= 1 && (r.lay === null || r.lay < 7), 'overlay canvases all at z-index 7 or lower (those created so far), the asteroid layer is below', { zmax: r.zmax, n: r.nz, lay: r.lay });
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); console.log('asm helper present:', r.asm); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
