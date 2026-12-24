// R387: Legendary completion: stage layers visible in card paint (rockets, gates), stage-3 flight forms, every stage differs from the one before
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => { if (window.hubMotion) for (const k of Object.keys(hubMotion.painters)) delete hubMotion.painters[k]; });   // R432: these check the older layered art under the new painters
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const ids = ['lg_harrier','lg_starbreaker','lg_emberphoenix','lg_gilded','lg_ashen','lg_frost','sr_solar','sr_abyss','sr_sentinel','sr_foundry','lg_clockwork','lg_halo'];
    const A = hubR349, out = { stages: {}, fly: {} };
    const sh = hubR312.shop(); sh.us = sh.us || {}; sh.st = sh.st || {}; ids.forEach(i => { sh.us[i] = 3; }); hubR312.shopSave(sh);
    const mk = () => { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 160, 120); return x; };
    const draw = (id, o, t) => { if (o.stage) { sh.st[id] = o.stage; hubR312.shopSave(sh); } o = Object.assign({ show: 1 }, o); const x = mk(); A.paint(x, hubR312.byId[id], 80, 60, 36, t, o); return x.getImageData(0, 0, 160, 120).data; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
    const states = [{ react: 0, fv: 0 }, { react: 0, fv: 1 }, { react: 0.7, fv: 0 }, { react: 0.5, fv: 0, rp: [0.5, 0.25], age: 0.5 }];
    for (const id of ids) {
      const per = []; for (let st = 1; st <= 3; st++) per.push(states.map(s => draw(id, Object.assign({ stage: st, rot: 0.4, lx: -3, ly: 1 }, s), 1.2)));
      out.stages[id] = per.map((cur, k) => k === 0 ? 0 : cur.reduce((a, d, j) => a + diff(d, per[k - 1][j]), 0));
    }
    ['sr_solar','sr_abyss','sr_sentinel','sr_foundry','lg_clockwork','lg_halo'].forEach(id => { out.fly[id] = [2, 3].map(st => diff(draw(id, { stage: st, fv: 0, lx: -3, ly: 1 }, 1.2), draw(id, { stage: st, fv: 1, lx: -3, ly: 1 }, 1.2))); });
    const x1 = mk(), x2 = mk(); A.paint(x1, hubR312.byId.lg_harrier, 80, 60, 70, 1.2, { stage: 3, fl: 0.5, age: 0.5 }); x2.save(); x2.translate(80, 60); const k = 70 / 84; x2.scale(k, k); x2.translate(-23, -42);
    const L = A.L, H = hubR351l, h0 = H.cur, l0 = L && L.cur; const f = i => i === 'lg_harrier' ? 3 : h0(i); H.cur = f; if (L && l0) L.cur = f;
    try { const fl = 0.5 * 34 * (0.85 + 0.3 * Math.sin(1.2 * 31 + 'lg_harrier'.length)); A.flame(x2, 'lg_harrier', Math.max(8, fl), 1.2, { c: hubR312.byId.lg_harrier.c, stage: 3, fl: 0.5, age: 0.5 }); A.hull(x2, 'lg_harrier', 1.2, { c: hubR312.byId.lg_harrier.c, stage: 3, fl: 0.5, age: 0.5 }); } finally { H.cur = h0; if (L && l0) L.cur = l0; }
    x2.restore(); out.rk = diff(x1.getImageData(0, 0, 160, 120).data, x2.getImageData(0, 0, 160, 120).data);
    return out;
  });
  console.log('stage-to-stage diff (all states, px):'); Object.entries(R.stages).forEach(([id, v]) => console.log('  ' + id.padEnd(16), v.join(',')));
  Object.entries(R.stages).forEach(([id, v]) => ok(v.slice(1).every(n => n >= 25), id + ': stages 2..3 each differ from the one before', v));
  Object.entries(R.fly).forEach(([id, v]) => ok(v[0] < 5 && v[1] > 100, id + ': flight form only from stage 3 (stage 2 / stage 3 px)', v));
  ok(R.rk < 400, 'Legendary rocket card paint is close to the layered hull path', R.rk);
  await p.evaluate(() => { const s = hubR312.shop(); s.us.sr_foundry = 3; hubR312.shopSave(s); hubR312.open && hubR312.open(); });
  await p.waitForTimeout(800);
  const sh2 = await p.evaluate(async () => { const r = document.getElementById('r312Shop'); if (!r) return { err: 'no shop' }; try { hubR349s.select('sr_foundry'); } catch (e) { return { err: String(e) }; } await new Promise(k => setTimeout(k, 1800)); const x = r.querySelector('.r386-x'); return { has: !!x, strip: x ? x.querySelectorAll('canvas[data-r386=st]').length : 0, title: x ? x.querySelector('b').textContent : '', light: x ? !!x.querySelector('input[data-r386=light]') : null, trails: ['sr_solar','sr_abyss','sr_sentinel','sr_foundry','lg_clockwork','lg_halo'].every(i => typeof hubR349.L.trail[i].fn === 'function') }; });
  ok(sh2.has && sh2.strip === 3 && sh2.title === 'Legendary tools' && sh2.light === false && sh2.trails, 'Legendary showroom: tools block, 3 stages, no lighting switch, own trails', sh2);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
