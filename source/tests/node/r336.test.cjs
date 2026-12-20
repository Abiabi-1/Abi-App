// R336: Daily shop (9:00 reset, rarity mix, crates for sale), ticket hours give goal shards. Phone + PC.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' }), k = ymd(new Date());
const seed = JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: {
  '08:00': { tasks: [e('t1', 'A'), e('t2', 'B'), e('t3', 'C'), e('t4', 'D')], calls: [], whatsapp: [], tickets: [], other: [] },
  '10:00': { tasks: [], calls: [], whatsapp: [], tickets: [e('k1', 'T')], other: [] },
  '11:00': { tasks: [e('t5', 'E')], calls: [], whatsapp: [], tickets: [], other: [] } } } } });
(async () => {
  const b = await H.chromium.launch();
  for (const phone of [true, false]) {
    const tag = phone ? 'phone ' : 'pc ';
    const ctx = await H.context(b, { hasTouch: phone, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '4'); }, arg: { d: seed } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', x => p.__e.push(String(x && (x.message || x)).slice(0, 200)));
    await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1366, height: 800 });
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(phone ? 9000 : 3000);
    const skip = p.getByText('Use this device only for now'); if (await skip.count()) await skip.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(phone ? 10000 : 5000);
    const sh = await p.evaluate(() => hubR312.shardPts());
    ck(tag + 'ticket hour counts as a goal hour: 4-entry hour + ticket hour = 0.5', sh === 0.5, sh);
    const d = await p.evaluate(() => {
      const D = hubR336d, t = (y, m, dd, h, mi) => new Date(y, m, dd, h, mi).getTime();
      const before = D.dayKey(t(2026, 11, 20, 8, 59)), at = D.dayKey(t(2026, 11, 20, 9, 0));
      const nr = new Date(D.nextReset(t(2026, 11, 20, 8, 59))), nr2 = new Date(D.nextReset(t(2026, 11, 20, 9, 0)));
      const a1 = JSON.stringify(D.offers('2026-12-20')), a2 = JSON.stringify(D.offers('2026-12-20')), a3 = JSON.stringify(D.offers('2026-12-21'));
      const cnt = { c: 0, r: 0, e: 0, l: 0, m: 0 }; let L = 0, M = 0, R = 0, E = 0, N = 300, short = 0;
      for (let i = 0; i < N; i++) { const o = D.offers('x' + i); o.items.forEach(q => cnt[q.r]++); if (o.items.length < 5) short++; const ks = o.crates.map(c => c.k); if (ks.includes('l')) L++; if (ks.includes('m')) M++; if (ks.includes('r')) R++; if (ks.includes('e')) E++; }
      return { before, at, nrH: nr.getHours() + ':' + nr.getDate(), nr2: nr2.getHours() + ':' + nr2.getDate(), same: a1 === a2, diff: a1 !== a3, cnt, L, M, R, E, N, short };
    });
    ck(tag + 'shop day changes at 9:00 (08:59 is still yesterday)', d.before === '2026-12-19' && d.at === '2026-12-20' && d.nrH === '9:20' && d.nr2 === '9:21', d);
    ck(tag + 'same day = same stock; next day = different stock', d.same && d.diff, d);
    ck(tag + 'R337: only common / rare / epic things (commons most); legendary + mythic are crate only', d.cnt.c > d.cnt.r && d.cnt.r > d.cnt.e && d.cnt.e > 0 && d.cnt.l === 0 && d.cnt.m === 0, d.cnt);
    ck(tag + 'Rare + Epic crates every day, Legendary ~35 % of days, Mythic ~10 %', d.R === d.N && d.E === d.N && d.L > d.N * 0.25 && d.L < d.N * 0.45 && d.M > d.N * 0.03 && d.M < d.N * 0.18, d);
    ck(tag + 'at least 5 item offers a day', d.short === 0, d);
    await p.evaluate(() => { const h = hubR312, s = h.shop(); s.x = -100000; h.shopSave(s); });
    const r = await p.evaluate(() => {
      const h = hubR312, D = hubR336d, o = D.offers(D.dayKey()), it = o.items.filter(q => !h.shop().own[q.id])[0], b0 = h.balance();
      const stB = JSON.parse(localStorage.getItem('hub_r312_pc2') || '{}'); const inv0 = (stB.inv && stB.inv.r) || 0;
      D.act('dl_item', it.id); const b1 = h.balance(), own = !!h.shop().own[it.id]; D.act('dl_item', it.id); const b2 = h.balance();
      D.act('dl_crate', 'r'); const hubPriceR0 = hubR336d.crateFor('r'); const inv1 = (JSON.parse(localStorage.getItem('hub_r312_pc2') || '{}').inv || {}).r || 0, b3 = h.balance();
      const lim = o.crates.filter(c => c.lim)[0]; let lt = null; if (lim) { D.act('dl_crate', lim.k); const b4 = h.balance(); D.act('dl_crate', lim.k); lt = [b4 - h.balance()]; }
      return { hubPriceR0, p: it.p, d1: b0 - b1, own, again: b1 - b2, cr: inv1 - inv0, crP: b1 - b3, lt };
    });
    ck(tag + 'buy an offer: points drop by its price, item owned, cannot be bought twice', r.own && r.d1 === r.p && r.again === 0, r);
    ck(tag + 'buy a Rare crate: +1 in the crate inventory for its price', r.cr === 1 && r.crP === r.hubPriceR0, r);
    ck(tag + 'limited crate (Legendary/Mythic) can be bought once a day', !r.lt || r.lt[0] === 0, r);
    await p.evaluate(() => { hubR312.open(); hubR312.tab('daily'); }); await p.waitForTimeout(900);
    const ui = await p.evaluate(() => { const ov = document.querySelector('.r312-dw .r312-cg'); const cards = document.querySelectorAll('.r312-dw .r312-cg .r312-c').length; const r = ov.getBoundingClientRect(); return { cards, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, txt: /9:00/.test(document.body.innerText), tabs: [...document.querySelectorAll('.r312-tb')].map(x => x.textContent).join(',') }; });
    ck(tag + 'Daily tab shows offers + crates, reset text, no sideways overflow', ui.cards >= 7 && ui.txt && ui.sw <= ui.cw + 1 && /Daily/.test(ui.tabs), ui);
    ck(tag + 'no page errors', p.__e.length === 0, p.__e);
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
