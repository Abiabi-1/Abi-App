// R426: rocket types, mythic asteroids and moonlets
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    const r = await p.evaluate(async () => {
      const A = hubR426, B = hubR349, o = {}, c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d');
      o.n = A.items.length; o.reg = A.items.every(i => hubR312.byId[i.id]); o.blank = [];
      for (const i of A.items) { x.clearRect(0, 0, 200, 200); B.paint(x, i, 100, 100, i.s === 'liv' ? 120 : 36, 1.3, { age: 0.4 }); const d = x.getImageData(0, 0, 200, 200).data; let n = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 20) n++; if (n < 300) o.blank.push(i.id); }
      const pts = []; for (let k = 0; k < 40; k++) pts.push({ x: 100 + k, y: 40 + k * 3 });
      for (const i of A.items.filter(i => i.s === 'liv')) { x.clearRect(0, 0, 200, 200); B.trail(x, i.id, pts, 1, 40, {}); const d = x.getImageData(0, 0, 200, 200).data; let n = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 10) n++; if (n < 50) o.blank.push(i.id + ' trail'); }
      // each Mythic asteroid must show its own art, not the shared dark rock of the older material painter
      const px = f => { x.clearRect(0, 0, 200, 200); x.save(); f(); x.restore(); return x.getImageData(0, 0, 200, 200).data; }, far = (a, b) => { let n = 0, m = 0; for (let k = 0; k < a.length; k += 4) { if (a[k + 3] > 20 || b[k + 3] > 20) { m++; if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 90) n++; } } return n / (m || 1); };
      const keep = window.hubMotion ? { ...hubMotion.painters } : {}; for (const k in keep) delete hubMotion.painters[k]; o.diff = A.items.filter(i => i.s === 'ast').map(i => +far(px(() => B.paint(x, i, 100, 100, 36, 1.3, {})), px(() => B.x[i.id].art(x, 100, 100, 36, 1.3, {}))).toFixed(2)); o.own = o.diff.every(d => d < 0.2); if (window.hubMotion) Object.assign(hubMotion.painters, keep);
      // rules
      const s = hubR312.shop(); for (const id of ['my_core', 'ml_tide']) s.own[id] = 1; hubR312.shopSave(s); hubR312.equip('my_core');
      const moved = []; const real = hubR269a.launch; hubR269a.launch = (bd, vx, vy) => moved.push([vx, vy]); o.id = A.hit({ x: 300, y: 300 }, [{ x: 100, y: 300, mode: 'orbit' }]); hubR269a.launch = real; o.pull = moved.length === 1 && moved[0][0] > 0;
      hubR312.equip('my_pearl') ; const s2 = hubR312.shop(); s2.own.my_pearl = 1; hubR312.shopSave(s2); hubR312.equip('my_pearl'); const m = { x: 100, y: 300, vx: 0, vy: 0, mode: 'fly' }; A.step({ x: 200, y: 300 }, [m], 0.1, 0); o.bend = m.vx > 0;
      return o;
    });
    ok(r.n === 23 && r.reg, t + '23 items registered', r); ok(r.blank.length === 0, t + 'every item paints', r.blank); ok(r.own, t + 'asteroids wear their own art', r.diff); ok(r.id === 'my_core' && r.pull && r.bend, t + 'core pulls, pearl bends', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
