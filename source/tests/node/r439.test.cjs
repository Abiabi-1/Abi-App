// Round 439: normal fast work must reach the other device soon, and the pill must not say "Synced" while something still waits.
// Usage: node r439.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const DAY = '2026-11-28', days = JSON.stringify({ v: 6, days: { [DAY]: { date: DAY, shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 's0', deal: 'Seed', notes: 'n', stage: 'Lead' }], calls: [], whatsapp: [], tickets: [], other: [] } } } } });
async function device(b, sb, first) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 36e5, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('hub_backup_snooze', String(Date.now() + 864e6)); localStorage.setItem('hub_rem_dismiss', '9999-12-31'); if (a.first) localStorage.setItem('dayEndReport_v6', a.days); }, arg: { first, days } } });
  const p = await ctx.newPage(); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3200);
  const ch = p.locator('[data-c="cloud"], [data-c="merge"]'); if (await ch.count()) { await ch.first().click(); await p.waitForTimeout(2500); }
  return p;
}
const ids = p => p.evaluate(() => [...(localStorage.getItem('dayEndReport_v6') || '').matchAll(/"id":"([a-z]\d+)"/g)].map(m => m[1]).sort().join(',')).catch(() => 'ERR');
const cloudHas = (sb, id) => String((sb.S.rows.get('dayEndReport_v6') || {}).value || '').includes('"id":"' + id + '"');
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, true); await A.waitForTimeout(2500); const B = await device(b, sb, false); await B.waitForTimeout(2500);
  let loads = 0; A.on('framenavigated', f => { if (f === A.mainFrame()) loads++; });
  const ev = A.evaluate.bind(A); A.evaluate = async (...x) => { for (let i = 0; ; i++) try { return await ev(...x); } catch (e) { if (i > 3 || !/context was destroyed/.test(e.message)) throw e; await A.waitForTimeout(3000); } };   // the app may reload once after its first cloud load
  let lie = '', want = ['s0'];
  for (let i = 1; i <= 7; i++) {           // seven entries, one every 2.5 s: a busy minute, not a storm
    await A.evaluate(i => { const d = JSON.parse(localStorage.getItem('dayEndReport_v6')); d.days['2026-11-28'].hours['10:00'].tasks.push({ id: 'x' + i, deal: 'Deal ' + i, notes: '', stage: 'Lead' }); localStorage.setItem('dayEndReport_v6', JSON.stringify(d)); }, i);
    want.push('x' + i); await A.waitForTimeout(2500);
  }
  await A.waitForTimeout(1500);
  check('the cloud has the newest entry within 4 s', cloudHas(sb, 'x7'));
  let t = 0; while (await ids(B) !== want.join(',') && t < 25) { await B.waitForTimeout(1000); t++; }
  check('the other device shows all of them within 25 s', await ids(B) === want.join(','), await ids(B));
  // a real storm: the key changes all the time; the guard holds it back, and the pill says so
  await A.evaluate(() => { let i = 0; window.__storm = setInterval(() => localStorage.setItem('hub_goals_v1', JSON.stringify({ tick: ++i })), 2300); });
  for (let i = 0; i < 30; i++) {
    await A.waitForTimeout(700);
    const s = await A.evaluate(() => ({ st: hubCloud.status(), tick: JSON.parse(localStorage.getItem('hub_goals_v1')).tick, lb: (document.querySelector('#cloudPill .cl-lb') || {}).textContent, n: hubCloud.pending() }));
    s.cloud = (JSON.parse((sb.S.rows.get('hub_goals_v1') || { value: '{}' }).value).tick) || 0;
    if (s.st === 'synced' && s.tick - s.cloud >= 4) lie = JSON.stringify(s);   // 4 changes behind is far more than the normal 1 s delay
  }
  await A.evaluate(() => clearInterval(window.__storm)); await A.waitForTimeout(2500);
  check('the pill never says Synced while a change is held back', !lie, lie);
  const w = await A.evaluate(() => ({ st: hubCloud.status(), lb: document.querySelector('#cloudPill .cl-lb').textContent, ti: document.getElementById('cloudPill').title, n: hubCloud.pending() }));
  check('the pill names what is waiting', w.st === 'waiting' && /Waiting to send/.test(w.lb) && w.n >= 1, JSON.stringify(w));
  await A.evaluate(() => hubCloud.fixNow()); await A.waitForTimeout(1500);
  check('Fix now sends it and the pill says Synced again', await A.evaluate(() => hubCloud.status()) === 'synced');
  // a page that still holds an older copy must not erase what was stored in the meantime (from the cloud or another section)
  const r = await A.evaluate(() => {
    const J = k => JSON.parse(localStorage.getItem(k)), day = '2026-11-28', out = {}, D = document.getElementById('fDay').contentWindow, W = document.getElementById('fDeals').contentWindow;
    D.__hubReload(); const ids = () => J('dayEndReport_v6').days[day].hours['10:00'].tasks.map(t => t.id);
    let d = J('dayEndReport_v6'); d.days[day].hours['10:00'].tasks.push({ id: 'outside1', deal: 'Outside', notes: '', stage: 'Lead' }); d.days[day].hours['10:00'].tasks = d.days[day].hours['10:00'].tasks.filter(t => t.id !== 'x1'); localStorage.setItem('dayEndReport_v6', JSON.stringify(d));
    D.eval("days['2026-11-28'].hours['10:00'].tasks.push({id:'page1',deal:'Page',notes:'',stage:'Lead'}); saveState();"); out.day1 = ids();
    D.eval("var q=days['2026-11-28'].hours['10:00']; q.tasks=q.tasks.filter(function(t){return t.id!=='x2'}); saveState();"); out.day2 = ids();
    const won = () => J('dealsTracker_v1').map(x => x.id), row = (id, n) => ({ id, deal: n, notes: '', plan: 'Free', billing: '', price: '', ts: 1795000000000, day, hk: '10:00' });
    localStorage.setItem('dealsTracker_v1', JSON.stringify([row('w1', 'One'), row('w2', 'Two')])); W.__hubReload();
    localStorage.setItem('dealsTracker_v1', JSON.stringify([row('w2', 'Two'), row('w3', 'Three')])); W.eval('render()'); out.won1 = won(); W.eval("deals=deals.filter(function(x){return x.id!=='w2'}); render();"); out.won2 = won();
    return out;
  });
  check('Day End: a save keeps an entry stored from outside, and its deletion', r.day1.includes('outside1') && r.day1.includes('page1') && !r.day1.includes('x1'), r.day1);
  check('Day End: the next save keeps it too, and a deletion made on the page counts', r.day2.includes('outside1') && r.day2.includes('page1') && !r.day2.includes('x1') && !r.day2.includes('x2') && r.day2.includes('x3'), r.day2);
  check('Won Deals: a redraw keeps a deal stored from outside, and its deletion', r.won1.sort().join() === 'w2,w3', r.won1);
  check('Won Deals: a deletion made on the page counts, the outside deal stays', r.won2.join() === 'w3', r.won2);
  check('no reload loop', loads <= 2, loads + ' reloads');
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
