// Round 67: random two-device sync stress on a fake cloud (never the real one). The Day End is changed the way the app does it
// (through the Day End page's own memory + its own save). Invariant: after settling, both devices hold exactly the entries that
// were added and not deleted – no day or entry may vanish.
// Usage: node fuzz.test.cjs <build dir> [seed] [steps]
const dist = process.argv[2], seed0 = +process.argv[3] || 1, steps = +process.argv[4] || 14;
process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
const DAYS = ['2026-11-21', '2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28'];
let seed = seed0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
const T0 = Date.UTC(2026, 10, 28, 7, 30, 0);
const seedDays = (() => { const days = {}; DAYS.slice(0, 5).forEach((d, i) => { days[d] = { date: d, shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': { tasks: [{ id: 's' + i, deal: 'Seed ' + i, notes: 'n', stage: 'Lead' }], calls: [], whatsapp: [], tickets: [], other: [] } } }; }); return JSON.stringify({ v: 6, days }); })();
async function device(b, sb, first) {
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('cloud_session_v1', JSON.stringify({ access: 'tok', refresh: 'ref', exp: Date.now() + 36e5, user: { id: 'u1', email: 'someone@example.test' } })); localStorage.setItem('hub_backup_snooze', String(Date.now() + 864e6)); localStorage.setItem('hub_rem_dismiss', '9999-12-31'); if (a.first) localStorage.setItem('dayEndReport_v6', a.days); }, arg: { first, days: seedDays } } });
  await ctx.addInitScript(t0 => { const RD = Date, s0 = RD.now(); class D extends RD { constructor(...a) { if (!a.length) super(t0 + (RD.now() - s0)); else super(...a); } static now() { return t0 + (RD.now() - s0); } } window.Date = D; }, T0);
  if (process.env.TRACE) await ctx.addInitScript(() => { const o = Storage.prototype.setItem; const f = location.href.slice(0, 4) === 'abou' ? 'frame' : 'top'; window.__tr = window.__tr || []; Storage.prototype.setItem = function (k, v) { try { if (k === 'dayEndReport_v6') { const has = /"id":"s0"/.test(v) ? 'S0' : '--'; const st = (new Error().stack || '').split('\n').slice(2, 6).map(x => x.trim().replace(/^at /, '').replace(/ \(.*:(\d+):\d+\)/, ':$1')).join(' < '); const L = JSON.parse(localStorage.getItem('__trlog') || '[]'); L.push([Date.now() % 1e6, f, has, st.slice(0, 140)]); localStorage.setItem('__trlog', JSON.stringify(L.slice(-60))); } } catch (e) {} return o.apply(this, arguments); }; });
  const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e && (e.message || e))));
  await boot(p); return { ctx, p, name: first ? 'A' : 'B' };
}
async function boot(p) {
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3200);
  const ch = p.locator('[data-c="cloud"], [data-c="merge"]'); if (await ch.count()) { await ch.first().click(); await p.waitForTimeout(2500); }
}
const entries = p => p.evaluate(() => { const d = JSON.parse(localStorage.getItem('dayEndReport_v6') || '{"days":{}}'), out = []; Object.keys(d.days || {}).forEach(k => { const hs = (d.days[k].hours || {}); Object.keys(hs).forEach(h => ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(s => (hs[h][s] || []).forEach(e => { if (e && e.id) out.push(k + '|' + e.id); }))); }); return out.sort(); }).catch(() => ['ERR']);
// the Day End page's own memory + own save, as when a person uses it
const viaPage = (p, fn, arg) => p.evaluate(([fn, arg]) => { const w = document.getElementById('fDay').contentWindow; return w.eval('(' + fn + ')(' + JSON.stringify(arg) + ')'); }, [fn, arg]).catch(e => 'ERR ' + e.message);
const addFn = `function (a) { var d = days; if (!d[a.day]) d[a.day] = { date: a.day, shiftStart: '10:00', shiftEnd: '14:00', hours: {} }; var h = d[a.day].hours['10:00'] || (d[a.day].hours['10:00'] = { tasks: [], calls: [], whatsapp: [], tickets: [], other: [] }); h.tasks.push({ id: a.id, deal: a.id, notes: '', stage: 'Lead' }); saveState(); return 1; }`;
const delFn = `function (a) { var d = days[a.day]; if (!d) return 0; var h = d.hours['10:00']; if (!h) return 0; var i = h.tasks.findIndex(function (t) { return t.id === a.id; }); if (i < 0) return 0; h.tasks.splice(i, 1); saveState(); return 1; }`;
// the "cloud already has data" question can open later than the wait after a reload: answer it whenever it is there, as a person would
const answer = async p => { const ch = p.locator('[data-c="cloud"], [data-c="merge"]'); if (await ch.count().catch(() => 0)) { await ch.first().click().catch(() => {}); await p.waitForTimeout(2500); } };
const settle = async (sb, ...ps) => { for (let i = 0; i < 3; i++) for (const p of ps) { await answer(p); await p.evaluate(() => window.dispatchEvent(new Event('focus'))).catch(() => {}); await p.waitForTimeout(1500); } };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase(); const log = [];
  const A = await device(b, sb, true); await A.p.waitForTimeout(2500); const B = await device(b, sb, false); await B.p.waitForTimeout(3000);
  const devs = [A, B]; const truth = new Set(DAYS.slice(0, 5).map((d, i) => d + '|s' + i)); let n = 0;
  for (let i = 0; i < steps; i++) {
    const D = pick(devs), r = rnd(), cur = await entries(D.p);
    if (r < 0.45) { const day = pick(DAYS), id = 'x' + (++n); const res = await viaPage(D.p, addFn, { day, id }); if (res === 1) { truth.add(day + '|' + id); log.push(D.name + ' add ' + day + '|' + id); } else log.push(D.name + ' add failed ' + res); }
    else if (r < 0.62 && cur.length) { const t = pick(cur).split('|'); const res = await viaPage(D.p, delFn, { day: t[0], id: t[1] }); if (res === 1) { truth.delete(t.join('|')); log.push(D.name + ' delete ' + t.join('|')); } }
    else if (r < 0.72) { sb.S.offline = true; log.push('offline'); await D.p.waitForTimeout(1200); const day = pick(DAYS), id = 'o' + (++n); if ((await viaPage(D.p, addFn, { day, id })) === 1) { truth.add(day + '|' + id); log.push(D.name + ' (offline) add ' + day + '|' + id); } await D.p.waitForTimeout(1500); sb.S.offline = false; log.push('online'); }
    else if (r < 0.82) { log.push(D.name + ' reload'); await D.p.reload(); await D.p.waitForTimeout(3200); const ch = D.p.locator('[data-c="cloud"], [data-c="merge"]'); if (await ch.count()) { log.push(D.name + ' asked: choose first'); await ch.first().click(); await D.p.waitForTimeout(2500); } }
    else if (r < 0.9) { log.push(D.name + ' storage cleared (IndexedDB) + reload'); await D.p.evaluate(() => new Promise(r => { const q = indexedDB.deleteDatabase('hubCloud'); q.onsuccess = q.onerror = q.onblocked = () => r(); setTimeout(r, 1500); })); await D.p.reload(); await D.p.waitForTimeout(3200); const ch = D.p.locator('[data-c="cloud"], [data-c="merge"]'); if (await ch.count()) { log.push(D.name + ' asked: choose first (' + await ch.first().getAttribute('data-c') + ')'); await ch.first().click(); await D.p.waitForTimeout(2500); } }
    else { log.push('wait'); await settle(sb, A.p, B.p); }
    await D.p.waitForTimeout(700);
  }
  await settle(sb, A.p, B.p, A.p, B.p); await settle(sb, A.p, B.p);
  const ea = await entries(A.p), eb = await entries(B.p), exp = [...truth].sort();
  const miss = x => exp.filter(e => !x.includes(e)), extra = x => x.filter(e => !exp.includes(e));
  const ok = JSON.stringify(ea) === JSON.stringify(exp) && JSON.stringify(eb) === JSON.stringify(exp);
  console.log((ok ? 'ok   ' : 'FAIL ') + 'seed ' + seed0 + ' (' + steps + ' steps): both devices hold exactly what was added and not deleted');
  if (!ok) { console.log('  A missing', miss(ea).join(','), '| A extra', extra(ea).join(',')); console.log('  B missing', miss(eb).join(','), '| B extra', extra(eb).join(',')); console.log('  steps:\n   ' + log.join('\n   ')); }
  if (process.env.TRACE) for (const D of devs) console.log(D.name + ' writes of dayEndReport_v6:\n   ' + (await D.p.evaluate(() => JSON.parse(localStorage.getItem('__trlog') || '[]').map(x => x.join(' ')).join('\n   '))));
  if (!ok) for (const D of devs) console.log('  ' + D.name + ' pill:', await D.p.evaluate(() => { const p = document.getElementById('cloudPill'); return p ? p.textContent + ' | ' + (p.title || '') : 'none'; }).catch(() => 'n/a'), '| banner:', await D.p.evaluate(() => !!document.getElementById('cloudBanner')).catch(() => '?'), '| conflicts:', await D.p.evaluate(() => (JSON.parse(localStorage.getItem('cloud_conflicts_v1') || '[]')).length).catch(() => '?'));
  const errs = A.p.__errs.concat(B.p.__errs); if (errs.length) console.log('  page errors:', errs.slice(0, 3).join(' | '));
  await b.close(); process.exit(ok ? 0 : 1);
})();
