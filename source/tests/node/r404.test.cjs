// R404: Ricochet bounce markers (5, 59), Pin brackets (14, 69), Meteor call hold ring + mark (4, 58)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const A = hubR404, px = (fn) => { const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const x = cv.getContext('2d'); const n = fn(x); const d = x.getImageData(0, 0, cv.width, cv.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) c++; return { n, c }; };
      hubR312u.lv = id => ({ a5: 3, m1: 3, a4: 3 })[id] || 0;
      const held = { x: innerWidth / 2, y: innerHeight / 2, ax: innerWidth / 2 + 120, ay: innerHeight / 2 - 90 };
      const ric = {}; for (const nb of [1, 2, 3]) ric[nb] = px(x => A.drawRic(x, held, nb));
      const pin = px(x => A.drawPin(x, [{ mode: 'orbit', vis: 1, x: 100, y: 100 }, { mode: 'orbit', vis: 1, x: 200, y: 120 }, { mode: 'fly', vis: 1, x: 300, y: 100 }], 3, 0));
      const hd = px(x => A.drawHold(x, 200, 200, .5)); const mk = px(x => A.drawMark(x, 200, 200, .8, 1));
      A.off = true; const off = px(x => A.drawRic(x, held, 3)).c; A.off = false;
      // live hold ring through real pointer events
      const t = document.body; t.dispatchEvent(new PointerEvent('pointerdown', { clientX: 150, clientY: 400, button: 0, bubbles: true, pointerType: 'touch' }));
      await new Promise(r => setTimeout(r, 350)); const live = A.hold; const cv = document.getElementById('r404Ov'); let lc = 0; if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) lc++; }
      document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await new Promise(r => setTimeout(r, 300)); const after = A.hold;
      return { ric, pin, hd, mk, off, live, lc, after };
    });
    const wide = vp.width > 800; ok(wide ? (r.ric[1].n === 3 && r.ric[3].n >= 4) : (r.ric[1].n === 3 && r.ric[2].n === 4 && r.ric[3].n === 5), vp.width + ' ricochet: origin + one marker per bounce + endpoint', r.ric);
    ok(wide ? r.ric[3].c >= r.ric[2].c && r.ric[2].c > r.ric[1].c : r.ric[3].c > r.ric[2].c && r.ric[2].c > r.ric[1].c, vp.width + ' more bounces draw more marks', r.ric);
    ok(r.pin.n === 2 && r.pin.c > 60, vp.width + ' pin brackets only on pinned orbiting moonlets', r.pin);
    ok(r.hd.c > 40 && r.mk.c > 40, vp.width + ' hold ring and landing mark draw', r);
    ok(r.off === 0, vp.width + ' off flag draws nothing', r);
    ok(r.live === 1 && r.lc > 40 && r.after === 0, vp.width + ' live hold: ring shows while held, clears on release', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
