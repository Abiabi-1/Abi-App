// R335: skill prices by place in the branch, goal shard 0.25, asteroid card rows are a line (name + number side by side). Phone and PC.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' }), k = ymd(new Date());
const seed = JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', hours: {
  '08:00': { tasks: [e('t1', 'A'), e('t2', 'B'), e('t3', 'C')], calls: [e('c1', 'C')], whatsapp: [], tickets: [], other: [] },
  '09:00': { tasks: [e('t4', 'D'), e('t5', 'E')], calls: [], whatsapp: [e('w1', 'E')], tickets: [], other: [e('o1', 'F')] },
  '10:00': { tasks: [e('t6', 'G')], calls: [], whatsapp: [], tickets: [], other: [] } } } } });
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
    const c = await p.evaluate(() => { const t = window.hubR312tree, B = t.byId; const o = {}; ['a1', 'a2', 'a3', 'a7', 'r1', 'r2', 'p1', 'p2', 'p3', 'e1', 'e2', 'f1', 'f6'].forEach(i => { o[i] = [t.cost(B[i], 1), t.cost(B[i], 2), t.cost(B[i], 3)].join('/'); }); return o; });
    ck(tag + 'prices: place in branch + 1, then 1, 2', c.a1 === '2/1/2' && c.a2 === '3/1/2' && c.a3 === '4/1/2' && c.a7 === '8/1/2' && c.r1 === '2/1/2' && c.r2 === '3/1/2' && c.e2 === '3/1/2' && c.f6 === '7/1/2', c);
    ck(tag + 'portal gun 10 then place + 1 for the next ones', c.p1 === '10/1/2' && c.p2 === '3/1/2' && c.p3 === '4/1/2', c);
    const s = await p.evaluate(() => { const h = window.hubR312; return { sh: h.shardPts(), tot: h.skillTotal(), d: h.dailyPts() }; });
    ck(tag + 'goal 4: hours with 4+ entries (08:00 and 09:00) = 2 shards = 0.5 points', s.sh === 0.5, s);
    ck(tag + 'total includes the shards', Math.abs(s.tot - (Math.floor(await p.evaluate(() => hubR312.points()) / 300) + (await p.evaluate(() => hubR312.tierCount())) + s.d + 0.5)) < 1e-9, s);
    await p.evaluate(() => hubR269a.open()); await p.waitForTimeout(800);
    const r = await p.evaluate(() => [...document.querySelectorAll('#r269Card .rc-r')].map(x => { const sp = x.querySelector('span').getBoundingClientRect(), bb = x.querySelector('b').getBoundingClientRect(), rr = x.getBoundingClientRect(); return { h: Math.round(rr.height), sameLine: Math.abs((sp.top + sp.height / 2) - (bb.top + bb.height / 2)) < 4, gap: Math.round(bb.left - sp.right) }; }));
    ck(tag + 'asteroid card: number on the same line as its name, close beside it', r.length >= 5 && r.every(x => x.h < 30 && x.sameLine && x.gap >= 0 && x.gap < 40), r);
    ck(tag + 'no page errors', p.__e.length === 0, p.__e);
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
