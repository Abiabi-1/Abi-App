const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let bad = 0; const ok = (n, c, m) => { if (!c) { bad++; console.log('FAIL', n, m || ''); } };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  await p.evaluate(() => { for (const k of Object.keys(hubMotion.painters)) delete hubMotion.painters[k]; });   // R434: checks the older layered art under the new painters
  const R = await p.evaluate(() => {
    const A = hubR349, out = {}; const sh = hubR312.shop(); sh.us = sh.us || {}; sh.st = sh.st || {};
    const mk = () => { const cv = document.createElement('canvas'); cv.width = 100; cv.height = 100; const x = cv.getContext('2d'); x.fillStyle = '#3a0a10'; x.fillRect(0, 0, 100, 100); return x; };
    const draw = (id, st, sz) => { sh.us[id] = 3; sh.st[id] = st; hubR312.shopSave(sh); const x = mk(); A.paint(x, hubR312.byId[id], 50, 50, sz, 1.3, { show: 1, stage: st, rot: 0.4 }); return x.getImageData(0, 0, 100, 100).data; };
    const ctr = d => { let s = 0, n = 0; for (let y = 46; y < 55; y++) for (let x = 46; x < 55; x++) { const i = (y * 100 + x) * 4; s += d[i] + d[i + 1] + d[i + 2]; n++; } return s / n / 3; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
    hubR391.ids.forEach(id => { [1, 2, 3].forEach(st => { [15, 40].forEach(sz => { hubR391.off = false; const on = draw(id, st, sz); hubR391.off = true; const off = draw(id, st, sz); hubR391.off = false; out[id + ':' + st + ':' + sz] = [Math.round(ctr(on)), Math.round(ctr(off)), diff(on, off)]; }); }); });
    return out;
  });
  Object.entries(R).forEach(([k, v]) => { ok(k + ' brighter core', v[0] > v[1] + 25, v); ok(k + ' layer visible', v[2] > 6, v); });
  ok('no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
  await b.close(); console.log(bad ? 'FAILED ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
