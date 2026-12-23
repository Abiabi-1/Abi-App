// R413: Set bonus, Expedition, Zenith
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, T = hubR312tree, P = hubR312, A = hubR413;
      window.__r337off = 0; localStorage.removeItem('hub_r312_tree'); P.skillFree = () => 999;
      o.locked = !!T.need('z1') && T.cost(T.byId.z1, 1) === 10 && !T.buy('z1'); localStorage.setItem('hub_r312_tree', JSON.stringify({ e11: 1, e12: 1, r9: 1 })); o.open = !T.need('z1') && T.buy('z1') && !!T.need('z1'); o.f1 = T.need('f1') === '';
      window.__r337off = 1; let L = 0; T.lv = id => (['f11', 'f12', 'z1'].includes(id) ? L : 0);
      o.off = A.luck() === 0 && !A.send() && !A.zenith(); L = 1;
      const rare = P.items.filter(i => i.r === 'r' && i.s !== 'abl' && !i.earn); const by = {}; rare.forEach(i => by[i.s] = by[i.s] || i.id); const ids = Object.values(by).slice(0, 3); ids.forEach(i => { P.grant(i); P.equip(i); }); o.luck = ids.length === 3 && A.luck() === 1;
      let now = Date.now(); A.now = () => now; const sh = hubR312crates.shards(); o.one = A.send() && !A.send() && !A.send(true) && A.collect(0) === false; now += 19e5; o.got = A.collect(0) === 5 && hubR312crates.shards() === sh + 5;
      L = 3; o.two = A.send(true) && A.send() && !A.send(); now += 19e5; A.rand = () => 0.9; o.risk = A.collect(0) === 20; 
      const n0 = hubR312crates.state().inv.l || 0; o.z = A.zenith() === 'Legendary' && !A.zenith() && hubR312crates.state().inv.l === n0 + 1; now += 7 * 864e5; o.z2 = !!A.zenith();
      P.open(); const seen = {}; for (const tab of ['mine', 'crates']) { P.tab(tab); await sleep(1300); const bx = document.querySelector('#r413Box'); seen[tab] = bx ? bx.textContent : ''; const s = document.getElementById('r312Shop'); if (s.scrollWidth > s.clientWidth + 2) o.ov = tab; }
      o.seen = /Set bonus/.test(seen.mine) && /Expedition/.test(seen.mine) && /Zenith/.test(seen.crates); return o;
    });
    ok(r.locked && r.open && r.f1, t + 'zenith needs 3 joints, II needs all branches', r); ok(r.off && r.luck, t + 'set bonus: off until learned, 3 of a rarity', r); ok(r.one && r.got && r.two && r.risk, t + 'expedition: wait, shards, two, risky', r); ok(r.z && r.z2 && r.seen && !r.ov, t + 'zenith weekly crate, blocks shown', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
