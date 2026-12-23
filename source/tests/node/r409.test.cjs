// R409: Wish pledge, Contract, Mining, Album, Collection quests
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, T = hubR312tree, P = hubR312, A = hubR409;
      // tree: joint needs both branches, costs 6/2/3
      window.__r337off = 0; localStorage.removeItem('hub_r312_tree'); P.skillFree = () => 99;
      o.locked = !!T.need('e11') && T.cost(T.byId.e11, 1) === 6 && T.cost(T.byId.e11, 3) === 3; T.buy('e1'); o.half = !!T.need('e11'); T.buy('r1'); o.open = !T.need('e11') && !T.need('f1') && T.need('e9') === 'e8';
      let L = 1; T.lv = id => (['e9', 'e11', 'e12', 'f7', 'f8'].includes(id) ? L : 0); window.__r337off = 1;
      let clock = new Date(2026, 11, 22, 10, 0); A.now = () => new Date(clock);
      const w = document.getElementById('fDay').contentWindow; let tk = 0; w.__r300.dayInfo = () => ({ n: 0, tk, gh: 0 });
      P.spend(-5000); const items = P.items.filter(i => i.p && !i.seas && !P.shop().own[i.id]);
      const i = items[0]; P.wish(i.id); P.wish(items[1].id); const b0 = P.balance(), price = Math.round(i.p * 0.6);
      o.pledge = A.pledge(i.id) && P.balance() === b0 - price && !A.pledge(items[1].id); o.cancel = A.pledgeEnd(i.id) === 'refund' && P.balance() === b0;
      A.pledge(i.id); clock = new Date(clock.getTime() + 8 * 864e5); o.collect = A.pledgeEnd(i.id) === 'item' && !!P.shop().own[i.id];
      clock = new Date(2026, 11, 22, 10, 0); const b1 = P.balance(); o.sign = A.takeContract() && P.balance() === b1 - 50 && !A.takeContract() && A.resolve() === ''; tk = 5; o.won = A.resolve() === 'won' && P.balance() === b1 + 50; tk = 0; o.weekly = !A.takeContract();
      L = 3; const b2 = P.balance(); A.takeContract(); clock = new Date(2026, 11, 22, 18, 0); o.lost = A.resolve() === 'lost' && P.balance() === b2 - 25 && !A.takeContract();
      const sh0 = hubR312crates.shards(); let n = 0; for (let k = 0; k < 8; k++) if (A.mine(2)) n++; o.mine = n === 5 && hubR312crates.shards() === sh0 + 5; L = 1; clock = new Date(2026, 11, 23, 10, 0); o.soft = !A.mine(1) && A.mine(2);
      o.q3 = A.quests().length === 3; L = 3; o.q7 = A.quests().length === 7;
      const pg = A.page('m'); o.early = !A.claimPage('m'); pg.all.forEach(x => P.grant(x.id)); const b3 = P.balance(); o.page = A.claimPage('m') && !A.claimPage('m') && P.balance() === b3 + 3000;
      const sh1 = hubR312crates.shards(); o.quest = A.claimQuest('ql') && !A.claimQuest('ql') && hubR312crates.shards() === sh1 + 60;
      P.open(); const seen = {}; for (const tab of ['wish', 'daily', 'mine']) { P.tab(tab); await sleep(1300); const bx = document.querySelector('#r409Box'); seen[tab] = bx ? bx.textContent.slice(0, 40) : ''; const s = document.getElementById('r312Shop'); if (s.scrollWidth > s.clientWidth + 2) o.ov = tab; } o.seen = seen;
      return o;
    });
    ok(r.locked && r.half && r.open, t + 'tree: joint skills need both branches, 6/2/3', r); ok(r.pledge && r.cancel && r.collect, t + 'pledge: pay, cancel refund, collect', r); ok(r.sign && r.won && r.weekly && r.lost, t + 'contract: win, weekly limit, loss refund', r);
    ok(r.mine && r.soft, t + 'mining: 5 a day, hit strength by layer', r); ok(r.q3 && r.q7 && r.early && r.page && r.quest, t + 'album and quests pay once', r); ok(/Wish pledge/.test(r.seen.wish) && /Contract/.test(r.seen.daily) && /Album/.test(r.seen.mine) && !r.ov, t + 'blocks in the three tabs, no overflow', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
