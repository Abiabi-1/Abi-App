// Round 68: sync check / fix now / stuck updates, on a fake cloud (never the real one).
// Usage: node sync2.test.cjs <build dir with index.html>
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
  if (!first) await p.waitForSelector('[data-c="cloud"]', { timeout: 12000 }).catch(() => {});   // the question can open later than the wait above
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
  let c = await B.p.evaluate(() => window.hubCloud.check());
  check('check: a synced device reports every part as the same', c.ok && c.rows.length >= 2 && c.rows.every(x => x.same), JSON.stringify(c.rows && c.rows.filter(x => !x.same)));
  const cA = await A.p.evaluate(() => window.hubCloud.check());
  check('check: both devices show the same account group', c.ws === cA.ws && c.ws.length >= 3, c.ws + ' / ' + cA.ws);
  // 1. a half-typed box on B blocks automatic apply: the check says so, "Fix now" brings the update in
  await B.p.evaluate(() => { const i = document.createElement('input'); i.type = 'text'; i.id = 'zz_draft'; document.body.appendChild(i); i.value = 'half typed'; });
  await edit(A.p, 'dayEndReport_v6', "d.days['2026-11-28'].hours['10:00'].tasks.push({id:'e7',deal:'Echo Store',notes:'',stage:'Lead'});d.days['2026-11-28'].hours['10:00'].at.tasks.push(Date.UTC(2026,10,28,5,15))");
  await settle(A.p, B.p, A.p, B.p);
  c = await B.p.evaluate(() => window.hubCloud.check());
  const row = c.rows.find(x => x.key === 'dayEndReport_v6');
  check('blocked update: the check says the cloud has changes not applied here, and why', !row.same && /not applied/.test(row.state) && /text in it/.test(c.why), JSON.stringify([row, c.why]));
  check('blocked update: B really does not have it yet', !names(await slot(B.p)).includes('Echo Store'));
  c = await B.p.evaluate(() => window.hubCloud.fixNow());
  check('Fix now: the update is applied and everything matches', names(await slot(B.p)).includes('Echo Store') && c.rows.every(x => x.same), JSON.stringify(c.rows.filter(x => !x.same)));
  await B.p.evaluate(() => { const i = document.getElementById('zz_draft'); if (i) i.remove(); });
  // 2. a cloud row that was re-created (its version starts again at 1) is still pulled
  const bv = sb.S.rows.get('dealsTracker_v1'); const newVal = JSON.stringify([{ id: 'w9', deal: 'Won Nine', notes: '', plan: 'Free', billing: '', price: '', ts: Date.UTC(2026, 10, 28), day: '2026-11-28', hk: '10:00' }]);
  const old = bv.version; bv.value = newVal; bv.version = 1;
  await settle(B.p, B.p, B.p);
  check('a cloud row with a LOWER version number (re-created) is still pulled', old > 1 ? ((await ls(B.p, 'dealsTracker_v1')) || []).some(x => x.deal === 'Won Nine') : true, 'old version ' + old);
  // 3. Settings shows the Sync check and it can be run
  await B.p.evaluate(() => window.hubSettings.open('sync')); await B.p.waitForTimeout(800);
  await B.p.evaluate(() => document.querySelector('[data-act=chk]').click()); await B.p.waitForTimeout(2500);
  const txt = await B.p.evaluate(() => (document.querySelector('#st6-ck') || {}).textContent || '');
  check('Settings → Sync & devices shows the Sync check result with Fix now', /Account group/.test(txt) && /Fix now/.test(txt) && /Day End Report/.test(txt), txt.slice(0, 250));
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
