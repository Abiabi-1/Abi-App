// R383: Mythic completion: stage layers visible in card paint (rockets, gates), stage-4 flight forms, Observatory entry / exit sides, Seed + Mirror reactions, every stage differs from the one before
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => { if (window.hubMotion) for (const k of Object.keys(hubMotion.painters)) delete hubMotion.painters[k]; });   // R432: these check the older layered art under the new painters
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const ids = ['sr_world','sr_void','sr_forge','sr_titan','sr_prism','my_sovereign','my_weaver','my_eclipse','my_observatory','my_garden','my_crown','my_infobs','my_cosmos','my_timekeeper','my_pulsar','my_seed','my_mirror'];
    const A = hubR349, out = { stages: {}, extra: {} };
    const sh = hubR312.shop(); sh.us = sh.us || {}; sh.st = sh.st || {}; ids.forEach(i => { sh.us[i] = 5; }); hubR312.shopSave(sh);
    const mk = () => { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 160, 120); return x; };
    const draw = (id, o, t) => { const x = mk(); A.paint(x, hubR312.byId[id], 80, 60, 36, t, o); return x.getImageData(0, 0, 160, 120).data; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
    const states = [{ react: 0, fv: 0 }, { react: 0, fv: 1 }, { react: 0.7, fv: 0 }, { react: 0.5, fv: 0, rp: [0.5, 0.25], age: 0.5 }];
    for (const id of ids) {
      const per = []; for (let st = 1; st <= 5; st++) per.push(states.map(s => draw(id, Object.assign({ stage: st, rot: 0.4, lx: -3, ly: 1 }, s), 1.2)));
      out.stages[id] = per.map((cur, k) => k === 0 ? 0 : cur.reduce((a, d, j) => a + diff(d, per[k - 1][j]), 0));
    }
    const fl = {}; ['sr_world','sr_void','sr_forge','sr_titan','sr_prism'].forEach(id => { fl[id] = [3, 4].map(st => diff(draw(id, { stage: st, fv: 0, lx: -3, ly: 1 }, 1.2), draw(id, { stage: st, fv: 1, lx: -3, ly: 1 }, 1.2))); }); out.extra.fly = fl;
    const pt = (id, st, rx, side) => { sh.st[id] = st; hubR312.shopSave(sh); window.__r383side = side; const x = mk(); x.translate(80, 60); A.portal(x, id, 60, 37, 1.2, 1, 1, 0, hubR312.byId[id].c, rx, [0, 0], 0); window.__r383side = ''; return x.getImageData(0, 0, 160, 120).data; };
    out.extra.obsSide = diff(pt('my_infobs', 4, 0.5, 'n'), pt('my_infobs', 4, 0.5, 'x')); out.extra.obsWave = diff(pt('my_infobs', 4, 0, ''), pt('my_infobs', 4, 0.5, 'n')); out.extra.obsReas = diff(pt('my_infobs', 4, 0.3, ''), pt('my_infobs', 5, 0.3, ''));
    out.extra.mirror = diff(pt('my_mirror', 2, 0, ''), pt('my_mirror', 2, 0.6, ''));
    out.extra.seed = diff(draw('my_seed', { stage: 1, react: 0 }, 1.2), draw('my_seed', { stage: 1, react: 0.7 }, 1.2));
    // card paint of a rocket now equals the layered path (hull) closely
    const x1 = mk(), x2 = mk(); A.paint(x1, hubR312.byId.my_sovereign, 80, 60, 70, 1.2, { stage: 3, fl: 0.5, age: 0.5 }); x2.save(); x2.translate(80, 60); const k = 70 / 84; x2.scale(k, k); x2.translate(-23, -42); const o2 = { c: hubR312.byId.my_sovereign.c, stage: 3, fl: 0.5, age: 0.5 }; A.flame(x2, 'my_sovereign', Math.max(8, 0.5 * 34 * (0.85 + 0.3 * Math.sin(1.2 * 31 + 'my_sovereign'.length))), 1.2, o2); A.hull(x2, 'my_sovereign', 1.2, o2); x2.restore();
    out.extra.rk = diff(x1.getImageData(0, 0, 160, 120).data, x2.getImageData(0, 0, 160, 120).data);
    return out;
  });
  console.log('stage-to-stage diff (all states, px):'); Object.entries(R.stages).forEach(([id, v]) => console.log('  ' + id.padEnd(14), v.join(',')));
  Object.entries(R.stages).forEach(([id, v]) => ok(v.slice(1).every(n => n >= 25), id + ': stages 2..5 each differ from the one before', v));
  Object.entries(R.extra.fly).forEach(([id, v]) => ok(v[0] < 5 && v[1] > 150, id + ': flight form only from stage 4 (stage 3 / stage 4 px)', v));
  ok(R.extra.obsSide > 40, 'Infinite Observatory: entry wave and exit wave differ', R.extra.obsSide);
  ok(R.extra.obsWave > 60, 'Infinite Observatory: wave appears on a crossing', R.extra.obsWave);
  ok(R.extra.obsReas > 20, 'Infinite Observatory: stage 5 instruments close up again', R.extra.obsReas);
  ok(R.extra.mirror > 60, 'Mirror gate reacts to contact', R.extra.mirror);
  ok(R.extra.seed > 100, 'Seed moonlet reacts to contact', R.extra.seed);
  ok(R.extra.rk === 0, 'rocket card paint = layered hull path', R.extra.rk);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
