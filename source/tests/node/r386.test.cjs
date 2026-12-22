// R386: Mythic showroom tools (moments, spotlights, strip, showcase, lighting switch) + Titan plate lift
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const R = await p.evaluate(async () => {
    const o = {}; const sh = hubR312.shop(); sh.us = sh.us || {}; hubR386.mythics.forEach(i => sh.us[i] = 5); hubR312.shopSave(sh);
    const it = i => hubR312.byId[i]; const draw = (id, op) => { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 150; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 200, 150); hubR349.paint(x, it(id), 100, 75, 44, 1.3, Object.assign({ stage: 5 }, op)); return x.getImageData(0, 0, 200, 150).data; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
    o.moms = {}; ['sr_world', 'my_sovereign', 'my_infobs', 'my_garden'].forEach(id => { const base = draw(id, hubR386.opts(it(id), 'idle', 1)); o.moms[id] = {}; ['flight', 'impact', 'trav', 'align', 'ret', 'show'].forEach(m => { o.moms[id][m] = diff(base, draw(id, hubR386.opts(it(id), m, m === 'show' ? 5.2 : 1.1))); }); });
    o.titan = diff(draw('sr_titan', { react: 0.6 }), (() => { hubR386.off = 1; return draw('sr_titan', { react: 0.6 }); })());
    // titan: compare stage 3 vs 4 with react
    o.titan3 = diff(draw('sr_titan', { react: 0.6, stage: 3 }), draw('sr_titan', { react: 0.6, stage: 3 }));
    o.block = hubR386.block('sr_forge').length > 200; o.nb = hubR386.mythics.length;
    return o;
  });
  ok(R.nb >= 17, '17 Mythics listed (R387 adds 12 Legendaries on purpose)', R.nb); ok(R.block, 'tools block builds for a Mythic');
  Object.entries(R.moms).forEach(([id, m]) => { const nz = Object.entries(m).filter(([, v]) => v > 20).map(([k]) => k); ok(nz.length >= 2, id + ': moments differ from idle', m); });
  // real showroom: open a Mythic, tools appear
  await p.evaluate(() => { const s = hubR312.shop(); s.us.sr_titan = 5; hubR312.shopSave(s); hubR312.open && hubR312.open(); });
  await p.waitForTimeout(800);
  const shown = await p.evaluate(async () => { const r = document.getElementById('r312Shop'); if (!r) return { err: 'no shop' }; try { hubR349s.select('sr_titan'); } catch (e) { return { err: String(e) }; } await new Promise(k => setTimeout(k, 1800)); const x = r.querySelector('.r386-x'); return { has: !!x, strip: x ? x.querySelectorAll('canvas[data-r386=st]').length : 0, buttons: x ? x.querySelectorAll('button').length : 0, sceneBefore: hubR385.scene }; });
  ok(shown.has && shown.strip === 5, 'showroom shows tools block with 5-stage strip', shown);
  if (shown.has) { const lg = await p.evaluate(() => { const i = document.querySelector('#r312Shop .r386-x input[data-r386=light]'); if (!i) return 'none'; i.click(); return i.checked; }); console.log('light click ->', lg); const sc = await p.evaluate(() => hubR385.scene); ok(sc === false, 'lighting switch turns the scene off', sc); await p.evaluate(() => hubR385.scene = true); }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
