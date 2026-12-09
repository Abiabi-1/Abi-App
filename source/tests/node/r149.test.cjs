// Round 149: two devices must not keep re-saving smartText_v1 for ever.
// Usage: node r149.test.cjs <build dir>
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
  await settle(A.p, B.p);
  // both devices have typed / learned a bit
  for (const P of [A, B]) await P.p.evaluate(() => { const s = JSON.parse(localStorage.getItem('smartText_v1') || '{"v":1,"items":[]}'); s.items = s.items || []; for (let i = 0; i < 40; i++) s.items.push({ text: 'phrase number ' + i + ' about onboarding the client', count: 2, first: Date.now(), last: Date.now() }); localStorage.setItem('smartText_v1', JSON.stringify(s)); });
  await settle(A.p, B.p, A.p, B.p);
  const v0 = (sb.S.rows.get('smartText_v1') || {}).version || 0;
  await A.p.waitForTimeout(30000);
  const v1 = (sb.S.rows.get('smartText_v1') || {}).version || 0;
  check('smartText_v1 settles (versions in 30 s idle)', v1 - v0 <= 2, 'v ' + v0 + ' -> ' + v1);
  // a storm: this key changes every 400 ms for 25 s (two copies fighting) – the cloud must not be written ~60 times
  await A.p.evaluate(() => localStorage.setItem('hub_goals_v1', JSON.stringify({ tick: 0 }))); await A.p.waitForTimeout(3000);
  const s0 = (sb.S.rows.get('hub_goals_v1') || {}).version || 0;
  await A.p.evaluate(() => { let i = 0; window.__storm = setInterval(() => { localStorage.setItem('hub_goals_v1', JSON.stringify({ tick: ++i })); }, 1500); });
  await A.p.waitForTimeout(25000);
  await A.p.evaluate(() => clearInterval(window.__storm));
  const s1 = (sb.S.rows.get('hub_goals_v1') || {}).version || 0;
  check('a storm on one key is slowed (cloud writes in 25 s: ~16 without the guard)', s1 - s0 <= 8, 'v ' + s0 + ' -> ' + s1);
  const cs = await A.p.evaluate(() => window.hubCloud.check()); const st = cs.rows.find(x => x.key === 'hub_goals_v1');
  check('Sync check says it is slowed down', /slowed down/.test(st.state), JSON.stringify(st));
  await A.p.evaluate(() => window.hubCloud.fixNow()); await A.p.waitForTimeout(1500);
  const cf = await A.p.evaluate(() => window.hubCloud.check());
  check('Fix now sends the newest value at once', cf.rows.every(x => x.same), JSON.stringify(cf.rows.filter(x => !x.same).map(x => x.key + ': ' + x.state)));
  const c = await A.p.evaluate(() => window.hubCloud.check());
  check('check shows all same', c.rows.every(x => x.same), JSON.stringify(c.rows.filter(x => !x.same).map(x => x.key + ': ' + x.state)));
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
