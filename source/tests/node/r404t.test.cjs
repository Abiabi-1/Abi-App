// R404k: link tap pulse
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vw of [1366, 390]) {
    const ctx = await H.context(b, { viewport: { width: vw, height: vw > 500 ? 900 : 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(() => {
      const P = hubR404t2, U = hubR312u, o = U.lv; U.lv = id => id === 'm2' ? 3 : o(id);
      const ms = [{ x: 100, y: 100 }, { x: 300, y: 100 }, { x: 300, y: 300 }, { x: 100, y: 300 }].map(m => Object.assign(m, { mode: 'orbit', vis: 1 }));
      const om = U.mls; U.mls = () => ms;
      const cw = P.route(ms, ms[0], 'cw'), acw = P.route(ms, ms[0], 'acw'); const key = r => r.map(m => m.x + ',' + m.y).join('|');
      const c = document.createElement('canvas'); c.width = 500; c.height = 500; const cx = c.getContext('2d');
      const half = P.draw(cx, cw, .5), px = cx.getImageData(0, 0, 500, 500).data; let n = 0; for (let i = 3; i < px.length; i += 4) if (px[i]) n++;
      const cx2 = document.createElement('canvas').getContext('2d'); const full = P.draw(cx2, cw, 1);
      const started = P.start(ms[1], performance.now()); P.setDir('acw'); const d1 = P.dir(); P.setDir('cw'); const d0 = P.dir();
      P.off = true; const offs = P.start(ms[1]); P.off = false; U.lv = o; const low = P.start(ms[1]); U.mls = om;
      return { cwLen: cw.length, same: cw[0] === cw[cw.length - 1], diff: key(cw) !== key(acw), acwSecond: acw[1].x + ',' + acw[1].y, n, half, full, started, d1, d0, offs, low, stored: localStorage.getItem('hub_r404_linkdir') };
    });
    ok(r.cwLen === 5 && r.same, vw + ' route is a closed loop back to the start', r);
    ok(r.diff && r.acwSecond === '100,300', vw + ' direction reverses the order', r);
    ok(r.n > 50 && r.half >= 2 && r.full === 4, vw + ' pulse draws along the cage', r);
    ok(r.started === 5 && r.offs === 0 && r.low === 0, vw + ' starts only at Link III and when not off', r);
    ok(r.d1 === 'acw' && r.d0 === 'cw' && r.stored === null, vw + ' direction saved and default clears storage', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
