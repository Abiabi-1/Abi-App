// R385: remaining Mythic parts (day/night band, void shards, forge cooling, garden light, crown jewel + curved paths, timekeeper hands) and the themed showroom scene
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => { if (window.hubMotion) for (const k of Object.keys(hubMotion.painters)) delete hubMotion.painters[k]; });   // R432: these check the older layered art under the new painters
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const A = hubR349, sh = hubR312.shop(); sh.us = sh.us || {}; Object.keys(hubR312.byId).forEach(i => { if (/^(sr_(world|void|forge|titan|prism)|my_)/.test(i)) sh.us[i] = 5; }); hubR312.shopSave(sh);
    const draw = (id, o, t, big) => { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 150; if (big) cv.className = 'r349-big'; const x = cv.getContext('2d'); if (!big) { x.fillStyle = '#000'; x.fillRect(0, 0, 200, 150); } A.paint(x, hubR312.byId[id], 100, 75, 44, t, o); return x.getImageData(0, 0, 200, 150).data; };
    const drawG = (id, o, t) => { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 150; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 200, 150); x.save(); x.translate(100, 75); A.portal(x, id, 60, 40, t, 1, 1, 0, [255, 255, 255], o.react, 0, 0); x.restore(); return x.getImageData(0, 0, 200, 150).data; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
    const withOff = f => { hubR385.off = true; const a = f(); hubR385.off = false; return a; };
    const chk = (id, st, o, t, g) => { const sh2 = hubR312.shop(); sh2.st = sh2.st || {}; sh2.st[id] = st; hubR312.shopSave(sh2); const f = () => (g ? drawG : draw)(id, Object.assign({ stage: st }, o), t); return diff(withOff(f), f()); };
    const o = {};
    o.world = [[2, 1.3], [3, 14]].map(([s, t]) => chk('sr_world', s, {}, t)); o.world1 = chk('sr_world', 1, {}, 1.3);
    o.void = [[2, {}], [5, { react: 0.9 }], [5, { react: 0.4 }]].map(([s, q]) => chk('sr_void', s, q, 1.3)); o.void1 = chk('sr_void', 1, {}, 1.3);
    o.forge = chk('sr_forge', 4, { react: 0.8 }, 1.3); o.forge3 = chk('sr_forge', 3, { react: 0.8 }, 1.3);
    o.garden = chk('my_garden', 1, {}, 1.3); o.gardenRet = chk('my_garden', 4, { react: 0.3 }, 1.3);
    o.crown = [chk('my_crown', 2, {}, 1.3), chk('my_crown', 4, { react: 0.5 }, 1.3)]; o.crown1 = chk('my_crown', 1, {}, 1.3);
    o.time = chk('my_timekeeper', 4, { react: 0.5 }, 1.3, true); o.time3 = chk('my_timekeeper', 3, { react: 0.5 }, 1.3, true);
    o.scene = {}; Object.keys(hubR385.themes ? Object.fromEntries(hubR385.themes.map(i => [i, 1])) : {}).forEach(id => { if (!hubR312.byId[id]) return; const a = draw(id, { stage: 3 }, 1.3, true); hubR385.scene = false; const c = draw(id, { stage: 3 }, 1.3, true); hubR385.scene = true; o.scene[id] = diff(a, c); });
    o.sceneSmall = (() => { const a = draw('sr_world', { stage: 3 }, 1.3, false); hubR385.scene = false; const c = draw('sr_world', { stage: 3 }, 1.3, false); hubR385.scene = true; return diff(a, c); })();
    return o;
  });
  ok(R.world[0] > 20 && R.world[1] > 100, 'World: atmosphere at stage 2, day / night band at stage 3', R.world); ok(R.world1 === 0, 'World: nothing at stage 1', R.world1);
  ok(R.void[0] > 20, 'Void: shards / streaks / pulse at stage 2', R.void); ok(R.void[1] > 20 && R.void[2] > 20, 'Void: impact hold and release at stage 5', R.void); ok(R.void1 > 0, 'Void: idle rim pulse and streaks from stage 1', R.void1);
  ok(R.forge > 20 && R.forge3 === 0, 'Forge: cooling edge after impact at stage 4 only', [R.forge, R.forge3]);
  ok(R.garden > 20 && R.gardenRet > 20, 'Garden: base-to-tip light and returning particles', [R.garden, R.gardenRet]);
  ok(R.crown[0] > 20 && R.crown[1] > 20 && R.crown1 === 0, 'Crown: jewel at stage 2, curved pieces at stage 4', [R.crown, R.crown1]);
  ok(R.time > 20 && R.time3 === 0, 'Timekeeper: hands from stage 4', [R.time, R.time3]);
  const ids = Object.keys(R.scene); ok(ids.length >= 14, 'themed scene defined for the Mythics', ids.length);
  ok(ids.every(i => R.scene[i] > 80), 'every Mythic scene shows behind the big view', R.scene); ok(R.sceneSmall === 0, 'no scene on small cards', R.sceneSmall);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
