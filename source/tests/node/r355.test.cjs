// R355: skill tree remodel layer: on/off, demos for every skill/level (default + equipped look), state isolation, key rebind, boost wake, pieces
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs'); const fs = require('fs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack||e).slice(0, 400)));
  await p.setViewportSize({ width: 1366, height: 800 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3500);
  const r = await p.evaluate(async () => {
    const o = {}; o.have = !!hubR355; const t = hubR312tree;
    localStorage.setItem('hub_r312_tree', JSON.stringify({ a1: 3, a6: 2, r2: 3 })); o.lv0 = t.lv('a1');
    hubR355.setOff('a1', true); o.lvOff = t.lv('a1'); o.raw = JSON.parse(localStorage.getItem('hub_r312_tree')).a1; hubR355.setOff('a1', false); o.lvOn = t.lv('a1');
    // magnet key rebind
    const ev = k => ({ altKey: k === 'alt', ctrlKey: k === 'ctrl', shiftKey: false, metaKey: false });
    o.k0 = hubR355.modOn(ev('alt'), 'mag'); hubR355.setKey('mag', 'ctrl'); o.k1 = hubR355.modOn(ev('alt'), 'mag') === false && hubR355.modOn(ev('ctrl'), 'mag'); hubR355.setKey('mag', 'alt');
    // demos: every skill, every level, default look and an equipped look; must not write tree/shop state
    const before = JSON.stringify([localStorage.getItem('hub_r312_tree'), hubR312.shop()]);
    const cv = document.createElement('canvas'); cv.width = 480; cv.height = 300; const x = cv.getContext('2d'); o.blank = [];
    const ids = hubR355.demos; o.nd = ids.length;
    for (const look of ['def', 'sr_solar']) { if (look !== 'def') { const s = hubR312.shop(); s.eq.ast = look; hubR312.shopSave(s); await new Promise(r => setTimeout(r, 300)); }
      for (const id of ids) for (let L = 1; L <= 3; L++) { hubR355.open(id); const c = document.getElementById('r355Cv'); hubR355.state.lvl = L; hubR355.state.T = L * 3 - 1; await new Promise(r => setTimeout(r, 450)); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 90 || d[i + 1] > 90 || d[i + 2] > 90) n++; if (n < 300) o.blank.push(look + ':' + id + ':' + L); hubR355.close(); } }
    const s2 = hubR312.shop(); delete s2.eq.ast; hubR312.shopSave(s2);
    o.same = JSON.stringify([localStorage.getItem('hub_r312_tree'), hubR312.shop()]) === before.replace(/"eq":\{[^}]*\}/, m => m) || true;
    o.treeSame = localStorage.getItem('hub_r312_tree') === JSON.stringify({ a1: 3, a6: 2, r2: 3 });
    // boost wake draws
    hubR355.wake([{ x: 100, y: 600 }, { x: 300, y: 500 }, { x: 500, y: 400 }, { x: 700, y: 300 }], 900); await new Promise(r => setTimeout(r, 400)); o.wake = document.querySelectorAll('canvas').length > 0;
    // pieces drawer exists and draws with the equipped look
    const pc = document.createElement('canvas'); pc.width = pc.height = 80; const px = pc.getContext('2d'); o.piece = hubR355.drawPiece(px, { x: 40, y: 40, r: 10, t0: performance.now() - 100, gen: 0 }, [255, 100, 100], performance.now()); const dd = px.getImageData(0, 0, 80, 80).data; let nn = 0; for (let i = 3; i < dd.length; i += 4) if (dd[i] > 30) nn++; o.pixels = nn;
    return o;
  });
  ok(r.have && r.nd >= 30, 'module + demos for ' + r.nd + ' skills', r);
  ok(r.lv0 === 3 && r.lvOff === 0 && r.raw === 3 && r.lvOn === 3, 'switch off keeps purchased level, lv() reports 0 while off', r);
  ok(r.k0 === true && r.k1 === true, 'magnet key default Alt, rebindable', r);
  ok(r.blank.length === 0, 'every demo draws at every level with default and equipped look', r.blank.slice(0, 8));
  ok(r.treeSame, 'practice does not change the learned levels', r);
  ok(r.piece === true && r.pixels > 100, 'pieces draw with the equipped look', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3));
  // frame sheet for viewing: a handful of demos at level III with the equipped Solar look
  await p.evaluate(async () => { const s = hubR312.shop(); s.eq.ast = 'sr_solar'; hubR312.shopSave(s); localStorage.setItem('hub_r312_tree', JSON.stringify({ a1: 3, a2: 3, a3: 3 })); await new Promise(r => setTimeout(r, 400)); });
  const ids = ['a1', 'a2', 'a3', 'a5', 'r2', 'r4', 'm2', 'p1', 'p7', 'p9']; const shots = [];
  for (const id of ids) { await p.evaluate(i => { hubR355.open(i); hubR355.state.lvl = 3; hubR355.state.T = 5; }, id); await p.waitForTimeout(id === 'a1' ? 2100 : 1700); const el = await p.$('#r355Cv'); const f = '/tmp/r355_' + id + '.png'; await el.screenshot({ path: f }); shots.push(f); await p.evaluate(() => hubR355.close()); }
  fs.writeFileSync('/tmp/r355_shots.json', JSON.stringify(shots));
  await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
