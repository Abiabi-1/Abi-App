// R427: older skill and shop extras (E list)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    const r = await p.evaluate(async () => {
      const o = {}, A = hubR427, S = hubR427s, sleep = n => new Promise(r => setTimeout(r, n));
      localStorage.setItem('hub_r312_tree', JSON.stringify({ a1: 3, a3: 3, a4: 3, a5: 3, a6: 3, r2: 3, e1: 3, e2: 3, e3: 3, e4: 3, e5: 3, e6: 3, f4: 3 })); await sleep(1200);
      o.chip = !!document.getElementById('r427Bar'); A.crater(1, .5); o.crater = A.craters().length === 1;
      o.mark = A.mark(100, 100) && A.mark(200, 200) && A.mark(300, 300) && A.marks.length === 2; A.gate(50, 50); o.gate = A.gates.length === 1;
      o.line = A.showerLine([[10, 10], [200, 200]]) === 6;
      const C = hubR312crates, h = hubR312; C.give('c'); C.give('c'); o.merge = C.merge('c') && C.state().inv.r >= 1;
      C.give('r'); const ids = C.pick3('r'); o.three = ids.length === 3 && JSON.stringify(C.pick3('r')) === JSON.stringify(ids); const before = C.state().inv.r, got = C.take('r', 1); o.take = got.it.id === ids[1] && C.state().inv.r === before - 1;
      const sh = C.state().sh; o.undo = S.undoCrate() && C.state().inv.r === before && (got.dup ? C.state().sh === sh - got.sh : !h.shop().own[got.it.id]);
      // layaway: parts, price drop, refund on expiry
      let s = h.shop(); s.tb = 1; const item = h.items.filter(i => i.p && i.s === 'ast' && !s.own[i.id] && !i.seas)[0]; s.x = (s.x || 0) - 100000; s.lay = { [item.id]: { p: 1000, u: Date.now() + 7 * 86400000 } }; h.shopSave(s);
      const bal = h.balance(); o.part = S.payPart(item.id) && h.balance() === bal - 500 && h.shop().lay[item.id].p === 500;
      S.sweep(); S.sweep(Date.now() + 2 * 86400000); o.drop = h.shop().lay[item.id].p === Math.round(500 * .95 * .95);
      S.sweep(Date.now() + 30 * 86400000); o.refund = h.balance() === bal;
      o.deals = S.deals().length === 2 && S.pickDeal(S.deals()[0].id) && !!S.picked();
      s = h.shop(); s.own[item.id] = { p: 0, t: 0 }; s.lo = [{ ast: item.id }]; s.eq = {}; h.shopSave(s); S.setAuto('deals', '0'); o.auto = S.auto('deals') && h.shop().eq.ast === item.id; s = h.shop(); s.eq = {}; h.shopSave(s); o.kept = !S.auto('deals');
      h.open(); h.tab('crates'); await sleep(1500); o.box = !!document.querySelector('#r427Box');
      return o;
    });
    for (const k of Object.keys(r)) ok(r[k], t + k, r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
