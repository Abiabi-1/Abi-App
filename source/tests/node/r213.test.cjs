// R213: the shared pool carries EVERY HubSpot link of a name (several deals can share one name), stages stay, and a change is shared within ~30 s.
// Usage: node r213.test.cjs <build dir>   (dummy names only, no contact data)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const LK = 'https://app.hubspot.com/contacts/1/record/0-3/';
const mk = tasks => JSON.stringify({ v: 6, days: { '2026-11-28': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks } } } } });
async function device(b, sb, tasks, joined) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('dayEndReport_v6', a.days); }, arg: { days: mk(tasks) } } });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); return { ctx, p };
}
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, [{ id: 'a1', deal: 'Twin Shop', number: LK + '111111111', notes: 'n', stage: 'Demo Completed' }, { id: 'a2', deal: 'Twin Shop', number: LK + '222222222', notes: 'n', stage: 'Going Live' }, { id: 'a3', deal: 'Solo Shop', number: LK + '333333333', notes: 'n', stage: 'Interested' }]);
  await A.p.evaluate(() => window.hubPool.act('create')); await A.p.waitForTimeout(2000);
  const rows = JSON.parse(sb.S.pool.rows.get('names').value); const tw = rows.find(x => x[0] === 'Twin Shop');
  check('pool row for a name with two HubSpot deals carries both links', tw && tw[4] && tw[4].length === 1 && [tw[1]].concat(tw[4]).sort().join() === [LK + '111111111', LK + '222222222'].sort().join(), JSON.stringify(tw));
  check('stage and single-link names unchanged', rows.find(x => x[0] === 'Solo Shop')[2] === 'Interested' && rows.find(x => x[0] === 'Solo Shop').length === 4, JSON.stringify(rows.find(x => x[0] === 'Solo Shop')));
  const B = await device(b, sb, []);
  await B.p.evaluate(() => window.hubPool.sync(true)); await B.p.waitForTimeout(1500);
  const e = await B.p.evaluate(() => window.hubPool.entries().find(x => x.name === 'Twin Shop'));
  check('B sees both links of the shared name', e && e.links.length === 2, JSON.stringify(e));
  // an old-style row (4 items) still reads
  const m = await A.p.evaluate(() => window.hubPool.mergeNames([['Old Shop', 'https://app.hubspot.com/contacts/1/record/0-3/444444444', 'Lead', 5]], []));
  check('old 4-item rows still merge', m.length === 1 && m[0][2] === 'Lead' && !m[0][4], JSON.stringify(m));
  // a NEW deal is shared by itself within ~30 s of the change (storage event of the Day End data)
  await A.p.evaluate((d) => { const k = 'dayEndReport_v6'; const o = JSON.parse(localStorage.getItem(k)); o.days['2026-11-28'].hours['10:00'].tasks.push({ id: 'n1', deal: 'Brand New Cafe', number: d + '555555555', notes: 'n', stage: 'Lead' }); localStorage.setItem(k, JSON.stringify(o)); window.dispatchEvent(new StorageEvent('storage', { key: k })); }, LK);
  await A.p.waitForTimeout(31000);
  const rows2 = JSON.parse(sb.S.pool.rows.get('names').value).map(x => x[0]);
  check('a new deal reaches the pool without pressing anything', rows2.includes('Brand New Cafe'), rows2.join('|'));
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
