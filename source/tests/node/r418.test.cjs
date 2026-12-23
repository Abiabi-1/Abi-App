// R418: Market day, Display room, Grand orrery
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, T = hubR312tree, P = hubR312, A = hubR418;
      window.__r337off = 0; localStorage.removeItem('hub_r312_tree'); P.skillFree = () => 999;
      o.req = !!T.need('f14') && !!T.need('f13'); localStorage.setItem('hub_r312_tree', JSON.stringify({ f9: 1, m9: 1, f12: 1, f1: 1, p1: 1 })); o.open = !T.need('f14') && !T.need('f13');
      window.__r337off = 1; let L = 0; T.lv = id => (['e14', 'f13', 'f14'].includes(id) ? L : 0);
      o.off = !A.swap() && !A.openRoom() && !A.crateItem(); L = 1;
      const d0 = P.weekDeal().id; o.swap = A.swap() && P.weekDeal().id !== d0 && !A.swap(); L = 3; o.two = A.swap() && !A.swap();
      P.spend(-30000); const c = A.crateItem(), b0 = P.balance(); o.crate = !!c && A.buyCrate() && !!P.shop().own[c.id] && P.balance() < b0 && !A.buyCrate();
      P.items.filter(i => i.p).slice(0, 12).forEach(i => P.grant(i.id)); P.equip(P.items.filter(i => i.p)[0].id);
      o.room = A.openRoom() && document.querySelectorAll('#r418Room figure').length === 9; const rm = document.getElementById('r418Room'); o.fit = rm.scrollWidth <= rm.clientWidth + 1; A.closeRoom(); o.shut = !document.getElementById('r418Room');
      P.open(); const seen = {}; for (const tab of ['daily', 'mine']) { P.tab(tab); await sleep(1300); const bx = document.querySelector('#r418Box'); seen[tab] = bx ? bx.textContent : ''; const s = document.getElementById('r312Shop'); if (s.scrollWidth > s.clientWidth + 2) o.ov = tab; }
      const cv = document.getElementById('r418Orr'); o.drawn = !!cv && cv.getContext('2d').getImageData(150, 150, 20, 20).data.some((v, k) => k % 4 === 3 && v); o.seen = /Market day/.test(seen.daily) && /Display room/.test(seen.mine) && /orrery/.test(seen.mine); return o;
    });
    ok(r.req && r.open, t + 'joint and required skills lock until learned', r); ok(r.off && r.swap && r.two && r.crate, t + 'market day: swaps and crate item', r); ok(r.room && r.fit && r.shut, t + 'display room opens, fits, closes', r); ok(r.seen && r.drawn && !r.ov, t + 'blocks and orrery shown', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
