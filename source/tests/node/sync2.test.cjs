// Round 66: more two-device sync scenarios on a fake cloud (never the real one).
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
  if (process.env.PROBE) return probe();
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, true); await A.p.waitForTimeout(2500); const B = await device(b, sb, false); await B.p.waitForTimeout(3000);
  check('B got the Day End and the Won Deals', names(await slot(B.p)) === 'Alpha Mart,Beta Cafe' && ((await ls(B.p, 'dealsTracker_v1')) || []).length === 1);
  // 1. Won Deals: add on A, B's open Won Deals page shows it
  await edit(A.p, 'dealsTracker_v1', "d.push({id:'w2',deal:'Won Two',notes:'',plan:'Free',billing:'',price:'',ts:Date.UTC(2026,10,28),day:'2026-11-28',hk:'10:00'})");
  const gotWon = async () => ((await ls(B.p, 'dealsTracker_v1').catch(() => null)) || []).some(x => x.deal === 'Won Two');
  await settle(A.p, B.p); for (let i = 0; i < 20 && !(await gotWon()); i++) await B.p.waitForTimeout(1000);   // the app applies an update after 12 quiet seconds
  check('a Won Deal added on A reaches B', await gotWon());
  // 2. delete an entry on A while B is offline; B comes back: it stays deleted and B's own new entry survives
  sb.S.offline = true;
  await edit(A.p, 'dayEndReport_v6', "var s=d.days['2026-11-28'].hours['10:00'];s.tasks=s.tasks.filter(function(t){return t.id!=='e2'});s.at.tasks=[s.at.tasks[0]]");
  await edit(B.p, 'dayEndReport_v6', "var s=d.days['2026-11-28'].hours['10:00'];s.tasks.push({id:'e3',deal:'Gamma Shop',notes:'from B offline',stage:'Lead'});s.at.tasks.push(Date.UTC(2026,10,28,5,9))");
  await B.p.waitForTimeout(2000); sb.S.offline = false;
  await settle(A.p, B.p, A.p, B.p);
  const sa = await slot(A.p), sbb = await slot(B.p);
  check('offline: A and B end with the same entries', names(sa) === names(sbb), names(sa) + ' | ' + names(sbb));
  check('offline: the entry deleted on A stays deleted', !names(sbb).includes('Beta Cafe') && !names(sa).includes('Beta Cafe'), names(sa) + ' | ' + names(sbb));
  check('offline: B\'s new entry is kept on both', names(sa).includes('Gamma Shop') && names(sbb).includes('Gamma Shop'), names(sa) + ' | ' + names(sbb));
  const timeOf = (s, n) => { const i = (s.tasks || []).findIndex(t => t.deal === n); return i < 0 ? null : (s.at && s.at.tasks ? s.at.tasks[i] : null); };
  check('offline: every entry keeps its own time', timeOf(sa, 'Alpha Mart') === Date.UTC(2026, 10, 28, 5, 1) && timeOf(sa, 'Gamma Shop') === Date.UTC(2026, 10, 28, 5, 9), JSON.stringify(sa.at));
  // 3. same entry's note edited on both: no duplicate rows
  await edit(A.p, 'dayEndReport_v6', "d.days['2026-11-28'].hours['10:00'].tasks.forEach(function(t){if(t.id==='e1')t.notes='A changed this'})");
  await edit(B.p, 'dayEndReport_v6', "d.days['2026-11-28'].hours['10:00'].tasks.forEach(function(t){if(t.id==='e1')t.notes='B changed this'})");
  await settle(A.p, B.p, A.p, B.p);
  const s2a = await slot(A.p), s2b = await slot(B.p);
  check('same entry edited on both: no duplicate rows, both devices agree', (s2a.tasks || []).filter(t => t.id === 'e1').length === 1 && JSON.stringify(s2a.tasks) === JSON.stringify(s2b.tasks), JSON.stringify([s2a.tasks, s2b.tasks]));
  // 4. B is typing in the Day End while A saves: B's typed text must not be lost
  await B.p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const n = d.querySelector('.hour-block .section[data-section=tasks] [data-f=notes]'); if (n) { n.focus(); n.value = 'typing on B right now'; n.dispatchEvent(new Event('input', { bubbles: true })); } });
  await edit(A.p, 'dayEndReport_v6', "d.days['2026-11-28'].hours['10:00'].tasks.push({id:'e4',deal:'Delta Spa',notes:'',stage:'Lead'});d.days['2026-11-28'].hours['10:00'].at.tasks.push(Date.UTC(2026,10,28,5,11))");
  await settle(A.p); await B.p.waitForTimeout(3000);
  const typed = await B.p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const n = d.querySelector('.hour-block .section[data-section=tasks] [data-f=notes]'); return n ? n.value : null; });
  check('typing on B is not wiped when A saves', typed === 'typing on B right now', typed);
  await B.p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const n = d.querySelector('.hour-block .section[data-section=tasks] [data-f=notes]'); if (n) { n.value = ''; n.blur(); } });
  await settle(A.p, B.p, A.p, B.p);
  check('...and A\'s entry reaches B afterwards', names(await slot(B.p)).includes('Delta Spa'), names(await slot(B.p)));
  // 5. no reload loop / banner stuck
  const banner = await B.p.evaluate(() => !!document.getElementById('cloudBanner') && document.getElementById('cloudBanner').classList.contains('show'));
  check('no "Update ready" bar left hanging on B', !banner);
  check('no page errors', !A.p.__errs.length && !B.p.__errs.length, A.p.__errs.concat(B.p.__errs).join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();

async function probe() {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(b, sb, true); await A.p.waitForTimeout(2500); const B = await device(b, sb, false); await B.p.waitForTimeout(3000);
  await B.p.evaluate(() => { try { sessionStorage.setItem('probe_loads', '0'); } catch (e) {} });
  await B.p.addInitScript?.(() => {});
  const snap = () => B.p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k).length; } return o; });
  const before = await snap();
  const nav0 = await B.p.evaluate(() => performance.timeOrigin);
  await edit(A.p, 'dayEndReport_v6', "d.days['2026-11-28'].hours['10:00'].tasks.push({id:'e9',deal:'Probe Co',notes:'',stage:'Lead'});d.days['2026-11-28'].hours['10:00'].at.tasks.push(Date.UTC(2026,10,28,5,12))");
  await settle(A.p, B.p, A.p, B.p);
  const after = await snap(), nav1 = await B.p.evaluate(() => performance.timeOrigin);
  console.log('top page reloaded on B:', nav0 !== nav1);
  const ch = Object.keys(after).filter(k => before[k] !== after[k]); console.log('keys changed on B:', ch.join(', '));
  await b.close();
}
