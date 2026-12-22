const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let bad = 0; const ok = (n, c, m) => { if (!c) { bad++; console.log('FAIL', n, m || ''); } };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const ids = hubR390.ids, A = hubR349, out = {}; const sh = hubR312.shop(); sh.us = sh.us || {}; sh.st = sh.st || {}; ids.forEach(i => { sh.us[i] = 3; sh.st[i] = 1; }); hubR312.shopSave(sh);
    const mk = () => { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 160, 120); return x; };
    const draw = (id, st, o, t) => { sh.st[id] = st; hubR312.shopSave(sh); const x = mk(); A.paint(x, hubR312.byId[id], 80, 60, id === 'lv_violet' ? 40 : 30, t, Object.assign({ show: 1, rot: 0.4 }, o)); return x.getImageData(0, 0, 160, 120).data; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
    const nonEmpty = d => { let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 40) n++; return n; };
    ids.forEach(id => { const it = hubR312.byId[id]; const ro = { react: 0.8, age: 0.4, ca: 0.6, rp: [0.7, 0.3], fl: 0.6, fin: 0.7 };
      out[id] = { cnt: hubR351l.count[id], txt: (hubR351l.stages[id] || []).length, ne: nonEmpty(draw(id, 1, {}, 1.2)), d12: diff(draw(id, 1, {}, 1.2), draw(id, 2, {}, 1.2)), d23: diff(draw(id, 2, ro, 1.2), draw(id, 3, ro, 1.2)), d1same: diff(draw(id, 1, {}, 1.2), draw(id, 1, ro, 1.2)) }; });
    const eq = hubR312.items.filter(i => hubR351l.count[i.id]).length;
    const gal = hubR390.ids.map(id => { const it = hubR312.byId[id]; let h = ''; try { h = hubR351l.gallery(it); } catch (e) { h = 'ERR'; } return [id, (h.match(/r351_stage/g) || []).length]; });
    return { gal, out, eq, tools: hubR386.mythics.indexOf('ast_nova') >= 0 && hubR386.mythics.indexOf('lv_violet') >= 0, rk: !!hubR387.rockets.lv_violet };
  });
  Object.entries(R.out).forEach(([id, v]) => { console.log(id.padEnd(12), JSON.stringify(v)); ok(id + ' count 3', v.cnt === 3); ok(id + ' text', v.txt === 3); ok(id + ' paints', v.ne > 30, v.ne); ok(id + ' stage 2 differs', v.d12 > 8, v.d12); ok(id + ' stage 3 differs', v.d23 > 8, v.d23); });
  R.gal.forEach(g => ok(g[0] + ' stage strip', g[1] >= 3, g[1]));
  ok('tools list', R.tools); ok('violet routed', R.rk); ok('no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
  await b.close(); console.log(bad ? 'FAILED ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
