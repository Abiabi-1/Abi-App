// R406 Bounty board and Time capsule
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)); const o = hubR312tree.lv; let L = 3; hubR312tree.lv = id => (['e7', 'e8'].includes(id) ? L : o(id));
      const A = hubR406bc, P = hubR312, out = {}; const w = document.getElementById('fDay').contentWindow; const real = w.__r300.dayInfo; w.__r300.dayInfo = () => ({ n: 60, tk: 3, gh: 2 });
      const b0 = P.balance(); out.claim = A.claim('n') && !A.claim('n') && P.balance() === b0 + 15; out.swap = A.swap('tk') && A.board()[1].p === 30; A.claim('tk'); A.claim('gh'); out.all = P.balance() - b0 === 60; out.streak = A.streak();
      P.spend(-500); const b1 = P.balance(); out.cant = !A.lock(b1 + 1, 7) && !A.lock(0, 7); out.lock = A.lock(50, 7) && P.balance() === b1 - 50 && !A.lock(1, 7); out.early = A.open() === 45 && P.balance() === b1 - 5;
      L = 1; await sleep(500); const b2 = P.balance(); out.l1 = !A.lock(10, 14) && A.lock(40, 7) && A.open() === false; const real2 = A.now; A.now = () => new Date(Date.now() + 8 * 864e5); out.due = A.open() === 44 && P.balance() === b2 + 4; A.now = real2; w.__r300.dayInfo = real;
      L = 3; await sleep(500); P.open(); await sleep(400); P.tab('daily'); await sleep(1500); out.box = !!document.querySelector('#r406Eco'); const s = document.getElementById('r312Shop'); out.ov = s.scrollWidth > s.clientWidth + 2; return out;
    });
    ok(r.claim && r.swap && r.all && r.streak === 1, t + 'bounty: claim once, harder goal, streak', r); ok(r.cant && r.lock && r.early && r.l1 && r.due, t + 'capsule: lock, early fee, levels, payout', r); ok(r.box && !r.ov, t + 'blocks show in Shop > Daily without overflow', r);
    if (vp.width === 390) await p.evaluate(() => document.querySelector('#r406Eco').scrollIntoView()); if (vp.width === 390) await p.screenshot({ path: '/tmp/eco.png' }); await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
