// R420: Portal window, Rocket garage, Trait stones
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, T = hubR312tree, A = hubR420, P = hubR312;
      let L = 0; T.lv = id => (['p14', 'r14', 'a11'].includes(id) ? L : 0); await sleep(600);
      o.off = !A.open() && A.launch('tasks') === null && A.slots().length === 0; L = 3; await sleep(1200);
      o.win = A.open() && !!document.getElementById('r420Win') && /·/.test(A.text(0)); const i0 = A.index(); o.next = A.next() && A.index() !== i0; A.close(); o.closed = !document.getElementById('r420Win');
      const liv = P.items.filter(i => i.s === 'liv' && hubR349.isNew(i.id))[0]; P.grant(liv.id); A.set('tasks', liv.id); o.garage = A.launch('tasks') === liv.id && A.liv() === liv.id; o.wrapped = !!document.getElementById('fDay').contentWindow.__r126Launch.__r420;
      const st = P.items.filter(i => i.r === 'l' || i.r === 'm').slice(0, 3); st.forEach(i => P.grant(i.id)); A.put(0, st[0].id); A.put(1, st[1].id); o.traits = A.slots().length === 2;
      const a = { x: 500, y: 500, vx: 100, vy: 0 }; A.apply(a, [], null, { fiery: 1 }, 0.1, true); o.fiery = a.vx > 100;
      const ml = { x: 560, y: 500, vx: 0, vy: 0, mode: 'fly' }; A.apply({ x: 500, y: 500, vx: 0, vy: 0 }, [ml], null, { magnetic: 1 }, 0.1, false); o.mag = ml.vx < 0;
      P.open(); P.tab('mine'); await sleep(1500); const bx = document.getElementById('r420Box'); o.block = !!bx && /Rocket garage/.test(bx.textContent) && /Trait stones/.test(bx.textContent) && bx.querySelectorAll('select').length === 7; const s = document.getElementById('r312Shop'); o.ov = s.scrollWidth <= s.clientWidth + 2; return o;
    });
    ok(r.off && r.win && r.next && r.closed, t + 'portal window opens, changes, closes', r); ok(r.garage && r.wrapped, t + 'garage picks the rocket for the section', r); ok(r.traits && r.fiery && r.mag, t + 'traits act on the asteroid', r); ok(r.block && r.ov, t + 'Collection blocks fit', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
