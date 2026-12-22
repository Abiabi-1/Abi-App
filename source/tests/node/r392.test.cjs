const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let bad = 0; const ok = (n, c, m) => { if (!c) { bad++; console.log('FAIL', n, m || ''); } };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const A = hubR349, out = {}; const sh = hubR312.shop(); sh.us = sh.us || {}; sh.st = sh.st || {};
    const mk = () => { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 160, 120); return x; };
    const dr = (id, k) => { sh.us[id] = 3; sh.st[id] = 3; hubR312.shopSave(sh); window.__r392c = k; const x = mk(); x.translate(80, 60); A.portal(x, id, 40, 24, 1.2, 1, 1, 0, null, 0, null, 0); window.__r392c = ''; return x.getImageData(0, 0, 160, 120).data; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
    const rb = (d, e) => { let r = 0, bl = 0; for (let i = 0; i < d.length; i += 4) { r += d[i] - e[i]; bl += d[i + 2] - e[i + 2]; } return [r, bl]; };
    ['lg_gilded', 'lg_ashen', 'lg_frost', 'my_infobs', 'my_cosmos', 'my_timekeeper'].forEach(id => { const o = dr(id, 'o'), bb = dr(id, 'b'), n = dr(id, ''); hubR392.off = true; const off = dr(id, 'o'); const offb = dr(id, 'b'); hubR392.off = false; out[id] = [diff(o, bb), diff(o, off), diff(n, off), rb(o, off)[0] > rb(o, off)[1], rb(bb, offb)[1] > rb(bb, offb)[0]]; });
    return out;
  });
  Object.entries(R).forEach(([id, v]) => { console.log(id, JSON.stringify(v)); ok(id + ' orange differs from blue', v[0] > 40, v); ok(id + ' rim added', v[1] > 40, v); ok(id + ' no rim without a colour', v[2] === 0, v); ok(id + ' orange is warm, blue is cool', v[3] && v[4], v); });
  ok('no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
  await b.close(); console.log(bad ? 'FAILED ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
