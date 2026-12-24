// R384: Mythic rockets fold back at flight end (stage 5), Mythic moonlets have stage 4 travel forms
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => { if (window.hubMotion) for (const k of Object.keys(hubMotion.painters)) delete hubMotion.painters[k]; });   // R432: these check the older layered art under the new painters
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const A = hubR349, sh = hubR312.shop(); sh.us = sh.us || {}; ['my_sovereign','my_weaver','my_eclipse','my_garden','my_crown','my_observatory'].forEach(i => sh.us[i] = 5); hubR312.shopSave(sh);
    const draw = (id, o, t) => { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 160, 120); A.paint(x, hubR312.byId[id], 80, 60, 40, t, o); return x.getImageData(0, 0, 160, 120).data; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
    const o = { rk: {}, ml: {} };
    ['my_sovereign','my_weaver','my_eclipse'].forEach(id => { o.rk[id] = [5, 4].map(st => diff(draw(id, { stage: st, fl: 0.6, fin: 0 }, 1.3), draw(id, { stage: st, fl: 0.6, fin: 1 }, 1.3))); o.rk[id].push(diff(draw(id, { stage: 5, fl: 0.6 }, 1.3), draw(id, { stage: 5, fl: 0.02 }, 1.3))); });
    ['my_garden','my_crown','my_observatory'].forEach(id => { o.ml[id] = [4, 3].map(st => { hubR384.off = true; const a = draw(id, { stage: st }, 1.3); hubR384.off = false; return diff(a, draw(id, { stage: st }, 1.3)); }); });
    return o;
  });
  Object.entries(R.rk).forEach(([id, v]) => { ok(v[0] > 40, id + ': stage 5 folds at flight end', v); ok(v[1] === 0, id + ': nothing extra below stage 5', v); ok(v[2] > 40, id + ': fading flame (real flight end) triggers the fold', v); });
  Object.entries(R.ml).forEach(([id, v]) => { ok(v[0] > 40, id + ': stage 4 travel form', v); ok(v[1] === 0, id + ': none at stage 3', v); });
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
