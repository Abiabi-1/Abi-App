// R388: Legendary layers part 2: rocket flight / flight-end parts, Frost / Ashen crossing, entrance assembly
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => { if (window.hubMotion) for (const k of Object.keys(hubMotion.painters)) delete hubMotion.painters[k]; });   // R432: these check the older layered art under the new painters
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const ids = ['sr_solar','sr_abyss','sr_sentinel','sr_foundry','lg_harrier','lg_starbreaker','lg_emberphoenix','lg_clockwork','lg_halo','lg_gilded','lg_ashen','lg_frost'];
    const A = hubR349, out = { fin: {}, fly: {}, st2: {}, gate: {}, asm: {} }; const sh = hubR312.shop(); sh.us = sh.us || {}; sh.st = sh.st || {}; ids.forEach(i => { sh.us[i] = 3; sh.st[i] = 3; }); hubR312.shopSave(sh);
    const mk = () => { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 160, 120); return x; };
    const draw = (id, o, t, st) => { sh.st[id] = st || 3; hubR312.shopSave(sh); const x = mk(); A.paint(x, hubR312.byId[id], 80, 60, 36, t, Object.assign({ show: 1, stage: st || 3, rot: 0.4, lx: -3, ly: 1 }, o)); return x.getImageData(0, 0, 160, 120).data; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
    ['lg_harrier','lg_starbreaker','lg_emberphoenix'].forEach(id => {
      out.fin[id] = diff(draw(id, { fl: 0.6 }, 1.2), draw(id, { fl: 0.6, fin: 0.7 }, 1.2));
      out.fly[id] = diff(draw(id, { fl: 0.1 }, 1.2), draw(id, { fl: 0.95 }, 1.2));
      hubR388.off = true; const offFly = diff(draw(id, { fl: 0.1 }, 1.2), draw(id, { fl: 0.95 }, 1.2)); hubR388.off = false; out.fly[id] = [out.fly[id], offFly];
      out.st2[id] = diff(draw(id, { fl: 0.6 }, 1.2, 2), draw(id, { fl: 0.6, fin: 0.7 }, 1.2, 2));
    });
    ['lg_frost','lg_ashen'].forEach(id => { const on = diff(draw(id, {}, 1.2), draw(id, { react: 0.7 }, 1.2)); hubR388.off = true; const off = diff(draw(id, {}, 1.2), draw(id, { react: 0.7 }, 1.2)); hubR388.off = false; out.gate[id] = [on, off]; });
    ids.forEach(id => { out.asm[id] = [diff(draw(id, {}, 1.2), draw(id, { asm: 0.2 }, 1.2)), diff(draw(id, { asm: 0.2 }, 1.2), draw(id, { asm: 0.7 }, 1.2))]; });
    return out;
  });
  console.log(JSON.stringify(R));
  Object.entries(R.fin).forEach(([id, v]) => ok(v >= 15, id + ': flight end changes the picture at stage 3', v));
  Object.entries(R.st2).forEach(([id, v]) => ok(v < 8, id + ': flight end does nothing before stage 3', v));
  Object.entries(R.fly).forEach(([id, v]) => ok(v[0] > v[1] + 20, id + ': in flight adds parts (with / without R388)', v));
  Object.entries(R.gate).forEach(([id, v]) => ok(v[0] > v[1] + 60, id + ': crossing reaction stronger than before', v));
  Object.entries(R.asm).forEach(([id, v]) => ok(v[0] > 100 && v[1] > 100, id + ': entrance assembles in steps', v));
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
