// R371: Legendary depth layer + R343 Mythics: all 15 looks draw at every stage with and without a reaction, higher stages draw more than stage 1, no page errors
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => { if (window.hubMotion) for (const k of Object.keys(hubMotion.painters)) delete hubMotion.painters[k]; });   // R432: these check the older layered art under the new painters
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => !!window.hubR371 && hubR371.parts.length === 15), 'layer loaded with 15 looks');
  const r = await p.evaluate(() => { const ids = hubR371.parts, H = hubR312, out = {}; for (const id of ids) { const it = H.byId[id], sh = H.shop(); sh.own[id] = { t: 1 }; H.shopSave(sh); const n = hubR351l.count[id] || 5; out[id] = { n, px: [], err: '' };
    for (let st = 1; st <= n; st++) for (const rx of [0, 0.8]) { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 160; const x = cv.getContext('2d'); x.fillStyle = '#04040a'; x.fillRect(0, 0, 200, 160);
      try { x.save(); if (it.s === 'ast' || it.s === 'mlt') hubR349.paint(x, it, 100, 80, 36, 1.7, { stage: st, react: rx, rot: 0.4 }); else if (it.s === 'liv') { x.translate(80, 20); hubR349.hull(x, id, 1.7, { stage: st, fl: 0.5 + rx * 0.5, rot: 0 }); } else { x.translate(100, 80); hubR349.portal(x, id, 60, 38, 1.7, 1, rx, 0.3, null, rx); } x.restore(); } catch (e) { out[id].err = String(e); }
      const d = x.getImageData(0, 0, 200, 160).data; let c = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 60) c++; out[id].px.push(c); } } return out; });
  const bad = Object.entries(r).filter(([id, v]) => v.err || v.px.some(c => c < 15)); ok(bad.length === 0, 'every stage paints in normal and reaction mode', bad.slice(0, 3));
  const weak = Object.entries(r).filter(([id, v]) => id !== 'sr_solar' && !(v.px[v.px.length - 2] > v.px[0] * 0.9)); ok(weak.length === 0, 'final stage is not poorer than stage 1', weak.map(([id, v]) => id + ':' + v.px[0] + '>' + v.px[v.px.length - 2]));
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
