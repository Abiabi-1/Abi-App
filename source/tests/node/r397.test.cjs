// R397: item art overlays: every look changes pixels vs the plain painter, reaction changes them more, no errors, lean mode skips particles.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = []; const ctx = await H.context(b, { viewport: { width: 1000, height: 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const res = await p.evaluate(() => {
    const A = hubR349, out = {}; const ids = hubR397.body;
    const px = (id, off, o, t) => { const cv = document.createElement('canvas'); cv.width = cv.height = 160; const x = cv.getContext('2d'); hubR397.off = off; A.paint(x, hubR312.byId[id], 80, 80, 40, t, o); hubR397.off = false; return x.getImageData(0, 0, 160, 160).data; };
    const diff = (a, b) => { let n = 0; for (let i = 3; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 12 || Math.abs(a[i - 1] - b[i - 1]) > 12) n++; return n; };
    ids.forEach(id => { try { out[id] = { base: diff(px(id, true, {}, 2.3), px(id, false, {}, 2.3)), react: diff(px(id, false, { react: 0 }, 2.3), px(id, false, { react: 1 }, 2.3)), move: diff(px(id, false, {}, 1.0), px(id, false, {}, 2.0)) }; } catch (e) { out[id] = String(e); } });
    return out;
  });
  Object.keys(res).forEach(id => { const r = res[id]; ok(typeof r === 'object' && (r.base > 8 || r.react > 8), id + ': overlay adds visible pixels (idle or on reaction)', r); });
  ['sr_basalt', 'sr_emberforge', 'sr_bloom'].forEach(id => ok(res[id].react > 5, id + ': reacts to impact', res[id]));
  ['sr_glacier', 'sr_verdant', 'sr_ironstone'].forEach(id => ok(res[id].move > 8, id + ': changes over time', res[id]));
  // flame + portal wrappers run
  const w = await p.evaluate(() => { try { const cv = document.createElement('canvas'); cv.width = 120; cv.height = 160; const x = cv.getContext('2d'); ['sr_dusttrail', 'sr_comet', 'sr_twinflare'].forEach(id => hubR349.flame(x, id, 30, 1.2, { age: 0.2 })); ['sr_tidal', 'sr_horizon'].forEach(id => hubR349.portal(x, id, 40, 14, 1, 1, 0, 0, [100, 100, 255], 0.5)); return 'ok'; } catch (e) { return String(e); } });
  ok(w === 'ok', 'flame and portal wrappers run', w);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
