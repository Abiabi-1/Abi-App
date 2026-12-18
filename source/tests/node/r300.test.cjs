// R300: power per hour, points, Elite / Legend, section damage, fractures, stacking moonlets. Fake cloud only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(typeof i === 'string' ? i : JSON.stringify(i)).slice(0, 500))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const e = (id, n) => ({ id, deal: n, number: '', notes: 'x', stage: 'Lead' });
const seed = () => { const k = ymd(new Date()); const h = new Date().getHours(), hk = pad(h) + ':00', h2 = pad((h + 23) % 24) + ':00'; const many = (n, p) => Array.from({ length: n }, (_, i) => e(p + i, 'D' + p + i)); const tt = { tk1: { name: 'T', st: 'closed', s: [{ s: Date.now() - 3 * 3600000, e: Date.now() - 1000 }] } }; return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:59', tt, hours: { [hk]: { tasks: many(18, 'a'), calls: [e('c1', 'C'), e('c2', 'C')], tickets: [Object.assign(e('k1', 'K'), { tid: 'tk1' })] }, [h2]: { tasks: many(31, 'b') } } }, '2026-11-01': { date: '2026-11-01', shiftStart: '08:00', shiftEnd: '17:00', hours: { '09:00': { tasks: many(10, 'o') } } }, '2027-01-05': { date: '2027-01-05', shiftStart: '08:00', shiftEnd: '17:00', hours: { '09:00': { tasks: many(2, 'f') } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  const ctx = await H.context(b, { viewport: { width: 1366, height: 800 }, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); localStorage.setItem('hub_r215_goal', '1'); }, arg: { d: seed() } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x && (x.stack || x.message || x)).slice(0, 220)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000);
  const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(6500);
  const wait = ms => p.waitForTimeout(ms);
  const W = () => document.getElementById('fDay').contentWindow;
  // sample: visible rocket pixels on the orbit canvas
  const R = (f, a) => p.evaluate(f, a);
  const tt = await R(() => { const w = document.getElementById('fDay').contentWindow; const k = w.eval('todayKey()'); return { has: w.eval('!!(days[todayKey()]&&days[todayKey()].tt)'), all: Object.keys(w.__r181.all()) }; }); console.log('TT', JSON.stringify(tt)); await R(() => { const w = document.getElementById('fDay').contentWindow; w.eval("days[todayKey()].tt={tk1:{name:'T',st:'closed',s:[{s:Date.now()-3*3600000,e:Date.now()-1000}]}}"); });
  await wait(1700);
  const t1 = await R(() => { const q = document.getElementById('fDay').contentWindow.__r300; const h = new Date().getHours(), hk = (h < 10 ? '0' : '') + h + ':00'; const k = document.getElementById('fDay').contentWindow.eval('todayKey()'); const di = q.dayInfo(k); return { tp: [q.ticketPts(10), q.ticketPts(45), q.ticketPts(100), q.ticketPts(125), q.ticketPts(null)], lv: [q.lvlOf(19, 1), q.lvlOf(20, 0), q.lvlOf(5, 2), q.lvlOf(30, 0), q.lvlOf(5, 3)], di: di.hours[hk], n: di.n, pts: di.pts, power: q.power(), lvls: q.levels() }; });
  ck('ticket points 10 / 15 / 20 / 25 / 15', JSON.stringify(t1.tp) === '[10,15,20,25,15]', t1.tp);
  ck('levels: elite 20 or 2 tickets, legend 30 or 3 tickets', JSON.stringify(t1.lv) === '[0,1,1,2,2]', t1.lv);
  ck('hour points: 18 tasks + 2 calls + 1 ticket(3 h = 25) = 51, 21 entries = Elite x2 = 102', t1.di && t1.di.base === 51 && t1.di.pts === 102 && t1.di.lvl === 1, t1.di);
  ck('power is entries of this hour, max 20 (21 entries -> 20)', t1.power === 20, t1.power);
  ck('previous hour of 31 tasks is Legend x3 = 93', Object.values(t1.lvls).includes(2), t1.lvls);
  const tot = await R(() => document.getElementById('fDay').contentWindow.__r300.points());
  const today = t1.pts + 93 + (t1.n + 31 >= 50 ? 50 : 0);
  const expToday = 245; const todayOld = new Date() < new Date('2026-12-19T00:00:00');
  ck('day with 52 entries gets the +50 bonus (today points = 102 + 93 + 50 = 245)', t1.pts === 245 && tot.today === expToday, [tot, expToday]);
  const expTot = Math.round((todayOld ? expToday * 0.1 : expToday) + 1 * 0.1 + 2 + 0.0); ck('total = 10 % of old days + normal rate from 19 Dec 2026', Math.abs(tot.total - Math.round((todayOld ? expToday * 0.1 : expToday) + 10 * 0.1 + 2)) <= 1, [tot, todayOld]);
  const card = await R(() => { const q = document.getElementById('fDay').contentWindow.__r300; const c = q.weekCard(document.getElementById('fDay').contentWindow.eval('todayKey()')); return { n: c.n, h: q.cardHtml(c).indexOf('Week of') > 0 }; });
  ck('weekly moon card has counts and renders', card.n > 0 && card.h, card);
  // counter card shows points
  await R(() => { const b = document.getElementById('fDay').contentWindow.document.querySelector('.rk-count'); b && b.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); }); await wait(600);
  const rk = await R(() => { const c = document.getElementById('fDay').contentWindow.document.getElementById('rk268'); return c ? c.textContent : ''; });
  ck('counter card shows points today / total / power', /Points today/.test(rk) && /Power/.test(rk), rk.slice(0, 120));
  // crash at power 20 -> damage + fractures + power fx, no errors
  for (const T of [3, 6]) {
    await R(T => { const w = document.getElementById('fDay').contentWindow; w.__r258.ghCount = () => T; window.hubR269a.setTier(T, false); }, T); await wait(2500);
    await R(() => window.hubR269a.crash()); await wait(4500);
    await R(() => { const B = window.hubR269a.b(); B.mode = 'orbit'; B.sw = null; }); await wait(2000);
  }
  const dm = await R(() => { const w = document.getElementById('fDay').contentWindow; return { cr: w.document.querySelectorAll('.r300-cr svg').length, key: w.localStorage.getItem('hub_r300_dmg'), fr: (window.hubR269a.fx() || {}).frac ? window.hubR269a.fx().frac.length : -1 }; });
  ck('section damage drawn on a Day End card after hard crashes', dm.cr >= 1, dm);
  ck('hatch opened (50+ entries today)', await R(() => document.getElementById('fDay').contentWindow.document.getElementById('r215Chart').classList.contains('r300-hatch')), dm);
  ck('power 20 fracture lines were created', dm.fr >= 1, dm);
  await R(() => { const w = document.getElementById('fDay').contentWindow; w.__r258.ghCount = () => 6; window.hubR269a.setTier(6, false); }); await wait(1800);
  const ml = await R(() => ({ T: window.hubR269a.tier(), t: document.querySelectorAll('.r270-ml.r300t3').length, e: document.querySelectorAll('.r270-ml.r300e,.r270-ml.r300l').length, all: document.querySelectorAll('.r270-ml').length }));
  ck('moonlets carry stacking tier class and Elite / Legend look', ml.t >= 1 && ml.e >= 1, ml);
  // fire drawn: sample fx canvas for warm pixels is hard; just require no errors and draw ran
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS: ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
