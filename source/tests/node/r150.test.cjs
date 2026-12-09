// Round 150: another copy keeps changing the Smart rules key – this copy must not keep reloading.
// Usage: node r150.test.cjs <build dir>
const path = require('path');
const dist = process.argv[2];
process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const DAY = '2026-11-28', T0 = Date.UTC(2026, 10, 28, 7, 30, 0);
const seedDays = JSON.stringify({ v: 6, days: { [DAY]: { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 'e1', deal: 'Alpha Mart', notes: 'first note', stage: 'Lead' }, { id: 'e2', deal: 'Beta Cafe', notes: 'second', stage: 'Lead' }], calls: [], whatsapp: [], tickets: [], other: [], at: { tasks: [Date.UTC(2026, 10, 28, 5, 1), Date.UTC(2026, 10, 28, 5, 2)] } } } } } });
const seedWon = JSON.stringify([{ id: 'w1', deal: 'Won One', notes: '', plan: 'Starter', billing: 'Monthly', price: '39', ts: Date.UTC(2026, 10, 27), day: '2026-11-27', hk: '10:00' }]);
async function device(b, sb, first) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 36e5, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('hub_backup_snooze', String(Date.now() + 864e6)); localStorage.setItem('hub_rem_dismiss', '9999-12-31'); if (a.first) { localStorage.setItem('dayEndReport_v6', a.days); localStorage.setItem('dealsTracker_v1', a.won); } }, arg: { first, days: seedDays, won: seedWon } } });
  await ctx.addInitScript(t0 => { const RD = Date, s0 = RD.now(); class D extends RD { constructor(...a) { if (!a.length) super(t0 + (RD.now() - s0)); else super(...a); } static now() { return t0 + (RD.now() - s0); } } window.Date = D; }, T0);
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e && (e.stack || e.message || e))));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  const ch = p.locator('[data-c="cloud"]'); if (await ch.count()) { await ch.first().click(); await p.waitForTimeout(2500); }
  return { ctx, p };
}
const ls = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const slot = async p => { const d = await ls(p, 'dayEndReport_v6'); return ((((d || {}).days || {})[DAY] || {}).hours || {})['10:00'] || { tasks: [] }; };
const names = s => (s.tasks || []).map(t => t.deal).sort().join(',');
const edit = (p, key, fn) => p.evaluate(([k, fn]) => { const d = JSON.parse(localStorage.getItem(k)); new Function('d', fn)(d); localStorage.setItem(k, JSON.stringify(d)); }, [key, fn]);
const settle = async (...ps) => { for (let i = 0; i < 3; i++) for (const p of ps) { await p.evaluate(() => window.dispatchEvent(new Event('focus'))); await p.waitForTimeout(1700); } };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, true); await A.p.waitForTimeout(2500); const B = await device(b, sb, false); await B.p.waitForTimeout(3000);
  await B.p.evaluate(() => localStorage.setItem('hub_auto2_v1', JSON.stringify({ v: 1, rules: [], seen: {} })));
  await settle(A.p, B.p, A.p, B.p);
  let loads = 0; A.p.on('framenavigated', f => { if (f === A.p.mainFrame()) loads++; });
  await A.p.waitForTimeout(13000);   // A is idle (no typing) long enough for an in-place or reload apply
  // an OLD copy (no storm guard) keeps changing the rules: written straight into the test cloud every 3 s
  sb.S.rows.set('hub_auto2_v1', { workspace_id: 'ws1', key: 'hub_auto2_v1', value: JSON.stringify({ v: 1, rules: [], seen: {} }), version: 1, updated_at: '2026-11-27T00:00:00Z' });
  await A.p.waitForTimeout(15000); loads = 0;   // first apply may reload once; what matters is the storm after it
  let n = 0; const ti = setInterval(() => { const r = sb.S.rows.get('hub_auto2_v1'); if (!r) return; n++; r.value = JSON.stringify({ v: 1, rules: [{ id: 'r1', name: 'R', on: false, runs: 100 + n, last: Date.now() }], seen: {} }); r.version++; }, 3000);
  await A.p.waitForTimeout(60000);
  clearInterval(ti);
  check('A does not reload while another copy keeps changing the Smart rules (reloads in 50 s)', loads <= 1, 'reloads: ' + loads);
  await settle(A.p, A.p, A.p);
  const ra = await A.p.evaluate(() => JSON.parse(localStorage.getItem('hub_auto2_v1') || '{}')), rb = await B.p.evaluate(() => JSON.parse(localStorage.getItem('hub_auto2_v1') || '{}'));
  const rw = sb.S.rows.get('hub_auto2_v1'); const ck = await A.p.evaluate(() => window.hubCloud.check()); console.log('DEBUG loads', loads, 'rl', await A.p.evaluate(() => sessionStorage.getItem('cloud_rl')), 'cloud row', rw ? 'v' + rw.version : 'none', JSON.stringify(ck.rows.filter(x => !x.same).map(x => x.key + ': ' + x.state)), ck.why);
  check('A has the newest rules from the cloud', ((ra.rules || [])[0] || {}).runs >= 100 + n - 3, JSON.stringify([ra.rules, rb.rules]).slice(0, 200));
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
