// R423: Hyperjump and Warp travel
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, A = hubR423, T = hubR312tree;
      let L = 0; T.lv = id => (['p15', 'p16'].includes(id) ? L : 0); await sleep(600);
      const cv = document.createElement('canvas'); cv.width = 400; cv.height = 400; cv.style.cssText = 'position:fixed;left:0;top:0;width:400px;height:400px;pointer-events:none'; document.body.appendChild(cv);
      o.off = A.jump(100, 100, cv, {}) === null && !A.open(); L = 1; await sleep(600);
      hubR312po.pairs = () => [{ o: { x: 100, y: 100 }, b: { x: 300, y: 300 } }]; const a = {}, j = A.jump(102, 100, cv, a); o.jump = Math.abs(102 + j.dx - 300) < 1 && Math.abs(100 + j.dy - 300) < 1;
      const j2 = A.jump(102, 101, cv, a); o.once = j2.n === 1;
      L = 3; await sleep(600); o.pin = A.pin('tasks') && A.pins()[0] === 'tasks';
      o.chip = false; await sleep(600); o.chip = !!document.getElementById('r423Chip'); o.open = A.open() && !!document.getElementById('r423Warp'); const bar = document.querySelector('#r423Warp div'); o.fit = bar.getBoundingClientRect().right <= innerWidth;
      const line = [...Array(12)].map((_, i) => ({ x: 20 + i * 30, y: 200 })), loop = [...Array(21)].map((_, i) => ({ x: 200 + 80 * Math.cos(i / 20 * 6.283), y: 200 + 80 * Math.sin(i / 20 * 6.283) }));
      o.loop = A.isLoop(loop) && !A.isLoop(line); A.close(); o.go = A.travel('tasks', line) === 'tasks'; await sleep(600); o.back = A.travel('lost', loop) === 'day'; return o;
    });
    ok(r.off && r.jump && r.once, t + 'rocket jumps once through the pair', r); ok(r.chip && r.open && r.fit && r.pin, t + 'warp screen opens, pins, fits', r); ok(r.loop && r.go && r.back, t + 'fly to a section, loop goes back', r);
    // drawing a path with the mouse flies there
    await p.evaluate(() => { window.hubShow('day'); }); await p.waitForTimeout(500); await p.evaluate(() => hubR423.open()); await p.mouse.move(40, vp.height - 200); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(40 + i * 25, vp.height - 200 - i * 10); await p.mouse.up(); await p.waitForTimeout(1500);
    const s = await p.evaluate(() => ({ gone: !document.getElementById('r423Warp'), sec: document.querySelector('#bar .tab.active').getAttribute('data-t') })); ok(s.gone && s.sec === 'tasks', t + 'drawn path travels to the pinned section', s);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
