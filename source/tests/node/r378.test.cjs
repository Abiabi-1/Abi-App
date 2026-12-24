// R378 (item 275): in lean mode every item icon keeps its silhouette and main colour (secondary motion / particles may go).
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1000, height: 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => { if (window.hubMotion) for (const k of Object.keys(hubMotion.painters)) delete hubMotion.painters[k]; });   // R432: these check the older layered art under the new painters
  const r = await p.evaluate(() => {
    const items = hubR312.items.filter(i => !i.s || ['ast', 'liv', 'mlt', 'gate'].includes(i.s)); const bad = []; let n = 0;
    const shot = (it, lean) => { window.__r348lean = lean; const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); try { hubR349.paint(x, it, 48, 48, 30, 2.0, {}); } catch (e) { return null; } const d = x.getImageData(0, 0, 96, 96).data; let cnt = 0, R = 0, G = 0, B = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { cnt++; R += d[i]; G += d[i + 1]; B += d[i + 2]; } return cnt ? { cnt, r: R / cnt, g: G / cnt, b: B / cnt } : { cnt: 0, r: 0, g: 0, b: 0 }; };
    for (const it of items) { const a = shot(it, false), l = shot(it, true); n++; if (!a || !l) { bad.push([it.id, 'throws']); continue; } if (a.cnt === 0) { window.__z = (window.__z || 0) + 1; continue; } const sil = Math.abs(l.cnt - a.cnt) / a.cnt, col = Math.hypot(l.r - a.r, l.g - a.g, l.b - a.b); if (l.cnt === 0 || sil > 0.3 || col > 45) bad.push([it.id, Math.round(sil * 100) + '%', Math.round(col)]); }
    window.__r348lean = false; return { n, bad, z: window.__z || 0 };
  });
  ok(r.n > 50 && r.z < r.n * 0.1, "items checked: " + r.n + ", blank in normal mode: " + r.z); ok(r.bad.length === 0, 'lean icons keep silhouette (within 30 %) and main colour (within 45)', r.bad.slice(0, 15));
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
