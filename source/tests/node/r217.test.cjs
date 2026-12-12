// R217: an account that is not in the pool gets added by itself while "automatic" is on (pool_auto_join); with it off, a reason is shown. Dummy names only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const LK = 'https://app.hubspot.com/contacts/1/record/0-3/';
const mk = tasks => JSON.stringify({ v: 6, days: { '2026-11-28': { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks } } } } });
async function device(b, sb, tasks) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 3e6, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('dayEndReport_v6', a.days); }, arg: { days: mk(tasks) } } });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); return { ctx, p };
}
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, [{ id: 'a1', deal: 'Shared Cafe', number: LK + '111111111', notes: 'n', stage: 'Demo Completed' }]);
  await A.p.evaluate(() => window.hubPool.act('create')); await A.p.waitForTimeout(2000);
  sb.S.pool.memberOf = false; sb.S.pool.auto = false;
  const B = await device(b, sb, []);
  await B.p.evaluate(() => window.hubPool.sync(true)); await B.p.waitForTimeout(1500);
  check('B not in pool, auto off: no names, reason stored', (await B.p.evaluate(() => window.hubPool.entries().length)) === 0 && /Not in the shared pool/.test(await B.p.evaluate(() => JSON.parse(localStorage.getItem('hub_r154_pool') || '{}').err || '')));
  sb.S.pool.auto = true;
  await B.p.evaluate(() => window.hubPool.sync(true)); await B.p.waitForTimeout(2000);
  const e = await B.p.evaluate(() => window.hubPool.entries().find(x => x.name === 'Shared Cafe'));
  check('auto on: B joins itself and gets the name', !!e && e.links.length === 1, JSON.stringify(e));
  check('call made', sb.S.pool.calls.includes('pool_auto_join'));
  await B.p.waitForTimeout(500);
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
