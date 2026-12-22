// R404b: link chevrons + sweep (15, 70, 71, 115, 165)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const A = hubR404l, px = (fn) => { const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const x = cv.getContext('2d'); const n = fn(x); const d = x.getImageData(0, 0, cv.width, cv.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) c++; return { n, c }; };
      const ms = [{ x: 100, y: 200 }, { x: 260, y: 120 }, { x: 330, y: 260 }, { x: 180, y: 330 }]; const s = A.order(ms);
      const ch = px(x => A.chev(x, s, true)), chO = px(x => A.chev(x, s, false));
      const sw = [.2, .6, 1].map(f => px(x => A.sweep(x, s, true, f)));
      A.off = true; const off = px(x => A.chev(x, s, true)).c + px(x => A.sweep(x, s, true, 1)).c; A.off = false;
      // live: fake moonlets + level
      hubR312u.lv = id => id === 'm2' ? 3 : 0; hubR312u.mls = () => ms.map(m => Object.assign({ mode: 'orbit', vis: 1 }, m));
      await new Promise(r => setTimeout(r, 600)); const cv = document.getElementById('r404Lk'); let lc = 0; if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) lc++; }
      hubR312u.lv = () => 0; await new Promise(r => setTimeout(r, 400)); let cl = 0; { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) cl++; }
      return { ch, chO, sw, off, lc, cl };
    });
    ok(r.ch.n === 4 && r.chO.n === 3, vp.width + ' one chevron per link (4 closed, 3 open)', r);
    ok(r.sw[0].n < r.sw[1].n && r.sw[1].n < r.sw[2].n && r.sw[2].c > r.sw[0].c, vp.width + ' sweep lights links one after another', r.sw);
    ok(r.off === 0, vp.width + ' off flag draws nothing');
    ok(r.lc > 30 && r.cl === 0, vp.width + ' live: drawn while learned, cleared when skill is off', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
