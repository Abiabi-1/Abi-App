// R406 Gravity well, Home gate, Echo
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)); const o = hubR312tree.lv; let L = 1; hubR312tree.lv = id => (['a9', 'p12', 'p13'].includes(id) ? L : o(id)); await sleep(1600);
      const A = hubR406wg, out = {}; for (let i = 0; i < 40 && !(hubR312u.ast() && hubR312u.disc()); i++) await sleep(250);
      out.chips = document.querySelectorAll('#r406Bar button').length;
      const fake = { x: 0, y: 0, vx: 0, vy: 0 }; A.pull(fake, { x: 100, y: 0 }, 0.1); out.pull = fake.vx > 0 && fake.vy !== 0;
      A.drop(100, 200); A.drop(200, 200); out.one = A.wells().length; L = 3; await sleep(500); A.drop(100, 300); out.two = A.wells().length;
      const g = A.gate(); out.gate = !!g; const bd = { x: 300, y: 300, x0: 300, y0: 300, retT: 0, retD: 1 }; let n = 0; while (A.leg(bd, 0.1) && n < 20) n++; const m = hubR312u.disc(); out.leg = n >= 3 && n < 8 && Math.abs(bd.x - m.x) < 2;
      A.place(200, 500); A.place(100, 600); const g1 = A.gate(); A.back(); out.back = Math.round(g1.x) === 100 && Math.round(A.gate().x) === 200;
      A.toggle(); out.off = A.gate() === null; A.toggle(); out.onAgain = !!A.gate();
      out.echo = A.ghost([[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]]) && A.echoes().length === 2; await sleep(1800); out.gone = A.echoes().length === 0; out.again = A.entry();
      A.life = 200; await sleep(700); out.expired = A.wells().length === 0; return out;
    });
    ok(r.chips === 2, t + 'Well and Gate chips for learned skills', r); ok(r.pull && r.one === 1 && r.two === 2 && r.expired, t + 'well pulls and curves, layer count, expires', r); ok(r.gate && r.leg && r.back && r.off && r.onAgain, t + 'home gate: leg through it, move, step back, remove', r); ok(r.echo && r.gone && r.again, t + 'echo replays, III at next entry', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
