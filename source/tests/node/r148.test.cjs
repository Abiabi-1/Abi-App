// Round 148: a key whose cloud row is gone (stale merge base) is created again; failed keys back off; Sync check explains.
// Usage: node r148.test.cjs <build dir>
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
  const A = await device(b, sb, true); await A.p.waitForTimeout(2500);
  await settle(A.p, A.p);
  let c = await A.p.evaluate(() => window.hubCloud.check());
  check('start: everything is the same', c.ok && c.rows.every(x => x.same), JSON.stringify(c.rows.filter(x => !x.same)));
  // the cloud row disappears while this device still holds its "last synced" record
  const had = sb.S.rows.has('dealsTracker_v1'); sb.S.rows.delete('dealsTracker_v1');
  await edit(A.p, 'dealsTracker_v1', "d.push({id:'w77',deal:'Row Gone Deal',notes:'',plan:'Free',billing:'',price:'',ts:Date.UTC(2026,10,28),day:'2026-11-28',hk:'10:00'})");
  await settle(A.p, A.p, A.p);
  check('setup: the row existed and was removed', had);
  const row = sb.S.rows.get('dealsTracker_v1');
  check('the missing cloud row is created again with this device\'s data', !!row && /Row Gone Deal/.test(row.value), row ? row.value.slice(0, 80) : 'no row');
  c = await A.p.evaluate(() => window.hubCloud.check());
  check('Sync check shows it as the same afterwards', c.rows.every(x => x.same), JSON.stringify(c.rows.filter(x => !x.same)));
  // same, but the data on this device did NOT change since the last sync (the real live case: record says synced, cloud has no row)
  const keep = sb.S.rows.get('dealsTracker_v1').value; sb.S.rows.delete('dealsTracker_v1');
  await settle(A.p, A.p, A.p);
  const row2 = sb.S.rows.get('dealsTracker_v1');
  check('an unchanged key whose cloud row is missing is sent again', !!row2 && row2.value === keep, row2 ? 'value differs' : 'no row');
  // the cloud returns at most 1000 rows per request: more than 1000 other rows must not hide the real keys (real live cause)
  sb.S.maxRows = 1000; for (let i = 0; i < 1150; i++) sb.S.rows.set('aaa_filler_' + String(i).padStart(4, '0'), { workspace_id: 'ws1', key: 'aaa_filler_' + String(i).padStart(4, '0'), value: '{}', version: 1, updated_at: '2026-11-27T00:00:00Z' });
  c = await A.p.evaluate(() => window.hubCloud.check());
  check('with 1150 other rows in the cloud every key is still seen (no false "only on this device")', c.rows.length >= 2 && c.rows.every(x => x.same), JSON.stringify(c.rows.filter(x => !x.same).map(x => x.key + ': ' + x.state)));
  sb.S.maxRows = 0; for (const k of [...sb.S.rows.keys()]) if (k.startsWith('aaa_filler_')) sb.S.rows.delete(k);
  // a key the cloud will not take: state says why, retries back off
  sb.S.rows.delete('hub_goals_v1');
  await A.p.evaluate(() => localStorage.setItem('hub_goals_v1', JSON.stringify({ day: 11 })));
  await A.p.route('**/rest/v1/kv*', async r => { const q = r.request(); if (q.method() === 'POST' || q.method() === 'PATCH') { if (/hub_goals_v1/.test(q.postData() || '')) return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }); } return r.fallback(); });
  const calls0 = sb.S.calls; await settle(A.p, A.p);
  c = await A.p.evaluate(() => window.hubCloud.check());
  const g = c.rows.find(x => x.key === 'hub_goals_v1');
  check('an unsent key says why in the Sync check', g && /not sent yet/.test(g.state) && /did not accept/.test(g.state) && /did not accept/.test(g.fail), JSON.stringify(g));
  const c1 = sb.S.calls; await A.p.waitForTimeout(20000); const used = sb.S.calls - c1;
  check('idle retry backs off (few cloud calls in 20 s)', used < 40, 'calls in 20 s: ' + used);
  check('no page errors', !A.p.__errs.length, A.p.__errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
