// R422: rare rocket, moonlet and theme rules
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, A = hubR422, P = hubR312;
      const cv = document.createElement('canvas'); document.body.appendChild(cv); o.off = !A.pos(1, 1, cv, {});
      const eq = (slot, r) => { const i = P.items.filter(i => i.s === slot && i.r === r)[0]; if (i) { P.grant(i.id); P.equip(i.id); } return !!i && A.rar(slot) === r; };
      o.eqR = eq('liv', 'e'); const who = {}; o.pos = A.pos(10, 10, cv, who) && A.pos(60, 60, cv, who) && A.paths()[0].pts.length === 2; await sleep(700); o.stay = A.paths().length === 1 && !!A.paths()[0].done;
      o.eqM = eq('mlt', 'l'); o.themes = P.items.filter(i => i.s === 'thm' && i.r === 'e').length; if (o.themes) o.eqT = eq('thm', 'e'); await sleep(1000); o.cv = !!document.getElementById('r422Fx'); return o;
    });
    ok(r.off && r.eqR && r.pos && r.stay, t + 'Epic rocket ribbon stays after the flight', r); ok(r.eqM && r.cv && (!r.themes || r.eqT), t + 'moonlet and theme rules draw', r);
    // a real flight reports its positions
    const n = await p.evaluate(async () => { hubR422.paths().length = 0; const w = document.getElementById('fDay').contentWindow; w.__r258 && w.__r258.go({ from: { x: 100, y: 500 } }); await new Promise(r => setTimeout(r, 900)); return hubR422.paths().length ? hubR422.paths()[0].pts.length : 0; });
    ok(n > 3, t + 'a real rocket flight feeds the path', n);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
