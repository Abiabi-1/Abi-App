// Round 64: two devices against a fake cloud (never the real one). Runs the same steps on the old engine and the new one.
// Usage: node sync.test.cjs <old cloud build dir> <new cloud build dir>
const path = require('path');
const [, , OLD, NEW] = process.argv;
let fails = 0; const results = [];
const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
const note = (n, v) => console.log('info ' + n + ': ' + v);
function harness(dist) { process.env.LEGACY_DIST = dist; const p = require.resolve('./_h.cjs'); delete require.cache[p]; return require('./_h.cjs'); }
const DAY = '2026-11-28';
const seedDays = JSON.stringify({ v: 6, days: { [DAY]: { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ deal: 'Alpha Mart', notes: 'first note', stage: 'Lead' }], calls: [], whatsapp: [], tickets: [], other: [], at: { tasks: [Date.UTC(2026, 10, 28, 5, 1)] } } } } } });

async function device(H, b, sb, name) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 36e5, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('hub_backup_snooze', String(Date.now() + 864e6)); localStorage.setItem('hub_rem_dismiss', '9999-12-31'); if (a.seed) localStorage.setItem('dayEndReport_v6', a.seed); }, arg: { seed: name === 'A' ? seedDays : null } } });
  await ctx.addInitScript(() => { window.__bootMark = Math.random(); try { if (!sessionStorage.getItem('__boots')) sessionStorage.setItem('__boots', '0'); sessionStorage.setItem('__boots', String(+sessionStorage.getItem('__boots') + 1)); } catch (e) {} });
  await ctx.addInitScript(() => { const t0 = Date.UTC(2026, 10, 28, 7, 30, 0), RD = Date, s0 = RD.now(); class D extends RD { constructor(...a) { if (!a.length) super(t0 + (RD.now() - s0)); else super(...a); } static now() { return t0 + (RD.now() - s0); } } window.Date = D; });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e && (e.stack || e.message || e))));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
  // an old "cloud already has data" choice: always keep the cloud copy as most users would
  const ch = p.locator('[data-c="cloud"]'); if (await ch.count()) { p.__asked = true; await ch.first().click(); await p.waitForTimeout(2500); }
  return { ctx, p };
}
const days = p => p.evaluate(() => JSON.parse(localStorage.getItem('dayEndReport_v6') || '{}'));
const tasksOf = (d, hk = '10:00') => (((d.days || {})['2026-11-28'] || {}).hours || {})[hk] || {};
const sync = async (...ps) => { for (const p of ps) await p.evaluate(() => { const b = document.querySelector('#cloudPill'); return true; }); for (let i = 0; i < 2; i++) for (const p of ps) { await p.evaluate(() => window.dispatchEvent(new Event('focus'))); await p.waitForTimeout(1800); } };
async function writeDays(p, fn) { await p.evaluate(fn => { const d = JSON.parse(localStorage.getItem('dayEndReport_v6')); new Function('d', fn)(d); localStorage.setItem('dayEndReport_v6', JSON.stringify(d)); }, fn); }

async function run(dist, tag) {
  const H = harness(dist), b = await H.chromium.launch(), sb = H.fakeSupabase();
  const A = await device(H, b, sb, 'A'); await A.p.waitForTimeout(2500);
  const Bd = await device(H, b, sb, 'B'); await Bd.p.waitForTimeout(3000);
  const R = {};
  R.bGotSeed = (tasksOf(await days(Bd.p)).tasks || []).some(t => t.deal === 'Alpha Mart');
  // 1. both devices change the Day End at the same time: A adds an entry, B (holding the old copy in its page) adds another
  const bootsB0 = await Bd.p.evaluate(() => sessionStorage.getItem('__boots'));
  await writeDays(A.p, "var s=d.days['2026-11-28'].hours['10:00']; s.tasks.push({deal:'Beta Cafe',notes:'from A',stage:'Interested'}); s.at.tasks.push(Date.UTC(2026,10,28,5,5));");
  await A.p.waitForTimeout(2600);
  // B's Day End page writes its in-memory copy (the old pages always save the whole day): simulate with the page's own save
  await Bd.p.evaluate(() => { const f = document.getElementById('fDay'), w = f.contentWindow; try { const d = w.eval('days'); const s = d['2026-11-28'] && d['2026-11-28'].hours['10:00']; if (s) { s.tasks.push({ deal: 'Gamma Shop', notes: 'from B', stage: 'Lead' }); (s.at = s.at || {}).tasks = (s.at.tasks || []).concat([Date.UTC(2026, 10, 28, 5, 7)]); } w.eval('saveState()'); } catch (e) { window.__e = e.message; } });
  R.evalErr = await Bd.p.evaluate(() => window.__e || '');
  await sync(Bd.p, A.p, Bd.p, A.p);
  const a1 = tasksOf(await days(A.p)), b1 = tasksOf(await days(Bd.p));
  const names = x => (x.tasks || []).map(t => t.deal).sort().join(',');
  R.bothKept = names(a1) === 'Alpha Mart,Beta Cafe,Gamma Shop' && names(b1) === names(a1);
  R.namesA = names(a1); R.namesB = names(b1);
  // 3. each entry keeps its own time
  const timeOf = (x, n) => { const i = (x.tasks || []).findIndex(t => t.deal === n); return i < 0 ? null : (x.at && x.at.tasks ? x.at.tasks[i] : null); };
  R.timesRight = timeOf(a1, 'Alpha Mart') === Date.UTC(2026, 10, 28, 5, 1) && timeOf(a1, 'Beta Cafe') === Date.UTC(2026, 10, 28, 5, 5) && timeOf(a1, 'Gamma Shop') === Date.UTC(2026, 10, 28, 5, 7);
  // 4. no page reload on B while applying the update
  R.noReloadB = (await Bd.p.evaluate(() => sessionStorage.getItem('__boots'))) === bootsB0;
  R.bShowsA = await Bd.p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; return (d.getElementById('reportPreview') || {}).textContent || ''; }).then(t => /Beta Cafe/.test(t));
  // 2/6. delete on A; then B loses its local database (as Safari does) and starts again: the deleted entry must not come back, no prompt
  await writeDays(A.p, "var s=d.days['2026-11-28'].hours['10:00']; var i=s.tasks.findIndex(function(t){return t.deal==='Beta Cafe'}); s.tasks.splice(i,1); s.at.tasks.splice(i,1);");
  await A.p.waitForTimeout(2600); await sync(A.p);
  await Bd.p.evaluate(() => new Promise(r => { const q = indexedDB.deleteDatabase('hubCloud'); q.onsuccess = q.onerror = q.onblocked = () => r(); setTimeout(r, 1500); }));
  await Bd.p.reload(); await Bd.p.waitForTimeout(3500);
  const asked = await Bd.p.locator('[data-c="cloud"]').count();
  R.noPromptAfterLostDb = asked === 0;
  if (asked) { await Bd.p.locator('[data-c="merge"], [data-c="both"], [data-c="cloud"]').first().click(); await Bd.p.waitForTimeout(2500); }
  await sync(Bd.p, A.p, Bd.p);
  R.deletedStaysDeleted = !(tasksOf(await days(A.p)).tasks || []).some(t => t.deal === 'Beta Cafe') && !(tasksOf(await days(Bd.p)).tasks || []).some(t => t.deal === 'Beta Cafe');
  // 7. a change made just before closing is sent at the next start
  await writeDays(Bd.p, "d.days['2026-11-28'].hours['10:00'].tasks.push({deal:'Delta Spa',notes:'before closing',stage:'Lead'}); d.days['2026-11-28'].hours['10:00'].at.tasks.push(Date.UTC(2026,10,28,5,9));");
  sb.S.offline = true; await Bd.p.waitForTimeout(1500); await Bd.p.close();
  sb.S.offline = false;
  const p2 = await Bd.ctx.newPage(); p2.__errs = []; p2.on('pageerror', e => p2.__errs.push(String(e && (e.stack || e.message || e)))); await p2.goto('http://legacy.local/index.html'); await p2.waitForTimeout(4500); await sync(p2, A.p);
  R.unsentSentLater = (tasksOf(await days(A.p)).tasks || []).some(t => t.deal === 'Delta Spa');
  R.errs = A.p.__errs.concat(p2.__errs).concat(Bd.p.__errs || []);
  await b.close(); return R;
}
(async () => {
  const O = await run(OLD, 'old'); const N = await run(NEW, 'new');
  const rows = [['bGotSeed', 'the second device gets the data'], ['bothKept', 'changes made on both devices at the same time are both kept (fix 1)'], ['timesRight', 'each Day End entry keeps its own time (fix 3)'], ['noReloadB', 'an update from the other device is applied without reloading the page (fix 4)'], ['bShowsA', 'the Day End shows the other device\'s entry right away (fix 4)'], ['noPromptAfterLostDb', 'no "cloud already has data" question after the local database was cleared (fix 6)'], ['deletedStaysDeleted', 'a deleted entry does not come back after the local database was cleared (fix 2)'], ['unsentSentLater', 'a change made just before closing is sent at the next start (fix 7)']];
  rows.forEach(([k, label]) => { note('old engine – ' + label, O[k]); check('new: ' + label, N[k] === true, JSON.stringify(N[k]) + (k === 'bothKept' ? ' A=' + N.namesA + ' B=' + N.namesB : '')); });
  note('old engine – page errors', JSON.stringify(O.errs).slice(0, 600));
  check('new: no page errors', !N.errs.length, N.errs.join(' | '));
  console.log('ERRS', JSON.stringify(N.errs).slice(0, 1500), 'evalErr', N.evalErr);
  console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
