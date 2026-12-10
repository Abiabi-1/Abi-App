// Round 182: ticket time in Analytics, Reports and Achievements. Usage: node r182.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'); const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const now = new Date(); const T = ymd(now); const Y = ymd(new Date(now.getTime() - 864e5));
const at = (d, h, m) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime();
const yd = new Date(now.getTime() - 864e5);
const tt = {
  t1: { id: 't1', home: T, name: '[Online Demo] Alpha', tag: '[Online Demo]', deal: 'Alpha', st: 'closed', fin: at(now, 11, 0), s: [{ s: at(now, 9, 0), e: at(now, 10, 10) }] },            // 70 min, 1 session
  t2: { id: 't2', home: T, name: '[Support] Beta', tag: '[Support]', deal: 'Beta', st: 'closed', fin: at(now, 12, 10), s: [{ s: at(now, 12, 0), e: at(now, 12, 10) }] },            // 10 min quick fix
  t3: { id: 't3', home: Y, name: '[Setup] Gamma', tag: '[Setup]', deal: 'Gamma', st: 'paused', s: [{ s: at(yd, 22, 30), e: at(yd, 23, 30) }, { s: at(now, 0, 0), e: at(now, 0, 30) }] }, // spans midnight, 2 sessions
};
const days = { v: 6, days: { [T]: { shiftStart: '09:00', shiftEnd: '17:00', hours: {}, tt: { t1: tt.t1, t2: tt.t2 } }, [Y]: { shiftStart: '09:00', shiftEnd: '17:00', hours: {}, tt: { t3: tt.t3 } } } };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('dayEndReport_v6', a.days); }, arg: { days: JSON.stringify(days) } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  const s = await p.evaluate((a) => { const r = window.hubTT.summary(a.T, a.T), y = window.hubTT.summary(a.Y, a.Y), all = window.hubTT.summary('', ''); return { today: Math.round(r.ms / 60000), n: r.n, yest: Math.round(y.ms / 60000), all: Math.round(all.ms / 60000), alln: all.n, paused: all.paused, done: all.done, types: all.types.map(x => x[0]).join() }; }, { T, Y });
  check('today minutes = 70 + 10 + 30 (after midnight)', s.today === 110 && s.n === 3, JSON.stringify(s));
  check('yesterday minutes = 60 (before midnight)', s.yest === 60, JSON.stringify(s));
  check('all time 170 min, 3 tickets, 2 finished, 1 paused', s.all === 170 && s.alln === 3 && s.done === 2 && s.paused === 1, JSON.stringify(s));
  check('types listed', /Online Demo/.test(s.types) && /Support/.test(s.types) && /Setup/.test(s.types), s.types);
  // analytics
  await p.evaluate(() => { localStorage.setItem('hub_ins_per', JSON.stringify('all')); window.hubShow('analytics'); }); await p.waitForTimeout(1500);
  await p.evaluate(() => window.hubIns.mount()); await p.waitForTimeout(300);
  const an = await p.evaluate(() => { const c = [...document.querySelectorAll('#anIns .an-c')].find(x => /Ticket time/.test(x.textContent)); return c ? c.textContent.replace(/\s+/g, ' ') : ''; });
  check('Analytics shows Ticket time card with 2h 50m', /Ticket time/.test(an) && /2h 50m/.test(an) && /3/.test(an), an);
  await p.evaluate(() => { localStorage.setItem('hub_ins_per', JSON.stringify('today')); window.hubIns.mount(); }); await p.waitForTimeout(400);
  const an2 = await p.evaluate(() => { const c = [...document.querySelectorAll('#anIns .an-c')].find(x => /Ticket time/.test(x.textContent)); return c ? c.textContent.replace(/\s+/g, ' ') : ''; });
  check('Analytics today = 1h 50m', /1h 50m/.test(an2), an2);
  // reports
  const types = await p.evaluate(() => window.hubR165.types());
  check('report type tt listed', types.includes('tt'), types.join());
  const rp = await p.evaluate(() => { const r = window.hubR165.set({ type: 'tt', per: 'all' }); return { rows: r.rows.length, ok: r.rows.every(x => x.length === r.cols.length), kpi: r.kpi.map(k => k.join(':')).join('|'), first: r.rows[0] }; });
  check('report rows: 4 (t1, t2, t3 two days), cells match', rp.rows === 4 && rp.ok, JSON.stringify(rp));
  check('report KPI total 2h 50m', /Total time:2h 50m/.test(rp.kpi) && /Tickets:3/.test(rp.kpi), rp.kpi);
  // achievements
  const ac = await p.evaluate(() => window.hubAch.compute().filter(a => a.cat === 'Ticket time').map(a => a.name + '=' + a.times + '/' + a.best));
  const g = n => ac.find(x => x.indexOf(n) === 0) || '';
  check('achievements exist (>= 20)', ac.length >= 20, ac.length);
  check('Quick fix unlocked', /=1\//.test(g('Quick fix')), g('Quick fix'));
  check('Paused and continued unlocked', /=1\//.test(g('Paused and continued')), g('Paused and continued'));
  check('One ticket worked for 1 hour unlocked (70 and 90 min)', /=2\//.test(g('One ticket worked for 1 hour')), g('One ticket worked for 1 hour'));
  check('2 hours in a day not unlocked (110 min today)', /=0\//.test(g('2 hours of ticket time in a day')), g('2 hours of ticket time in a day'));
  check('3 ticket types timed unlocked', /=1\//.test(g('3 ticket types timed')), g('3 ticket types timed'));
  const ids = await p.evaluate(() => window.hubAch.defs.slice(0, 5).map(d => d.id).join());
  check('old achievement ids unchanged (a0..a4)', ids === 'a0,a1,a2,a3,a4', ids);
  check('no page errors', errs.length === 0, errs.join(' | '));
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
