// Round 163: Analytics shows true data only (undated imports, Day End entry totals, lost reasons, missing info).
// Usage: node r163.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
const LK = id => 'https://app-na2.hubspot.com/contacts/6294249/record/0-3/' + id;
const pad = n => String(n).padStart(2, '0'); const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = ymd(new Date());
const man = [];
for (let i = 0; i < 60; i++) man.push({ imp: 1, id: 'w' + i, name: 'Imported Won ' + i, number: LK(80000000000 + i), pipeline: 'sales', stage: 'Closed Won All', ts: Date.now() });
for (let i = 0; i < 5; i++) man.push({ imp: 1, id: 'g' + i, name: 'Imported Going ' + i, number: LK(81000000000 + i), pipeline: 'sales', stage: 'Going Live', ts: Date.now() });
man.push({ id: 'l1', name: 'Lost One', number: LK(82000000001), pipeline: 'sales', stage: 'Closed Lost All', ts: Date.now() });
const days = { v: 6, days: { [today]: { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': {
  tasks: [{ id: 'tw', deal: 'Old Winner', number: LK(84000000001), notes: 'already won earlier', stage: 'Closed Won All', aw: 1 }, { id: 't1', deal: 'Real Deal', number: LK(83000000001), notes: 'talked', stage: 'Lead' }, { id: 't2', deal: '', number: '', notes: 'did not pick up', stage: '' }],
  calls: ['plain call one', 'plain call two did not pick up'], whatsapp: ['wa one'], tickets: ['[T] a ticket'], other: ['other one'] } } } } };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('dayEndReport_v6', a.days); localStorage.setItem('deals_v1', a.man); }, arg: { days: JSON.stringify(days), man: JSON.stringify({ manual: man }) } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(5000);
  const r = await p.evaluate(() => {
    const dash = window.hubDash.data().today, dashTotal = dash.tasks + dash.calls + dash.whatsapp + dash.tickets + dash.other;
    const m = window.hubIns.entries(); const t = Object.keys(m);
    const f90 = window.hubIns.funnel('90'), fAll = window.hubIns.funnel('all');
    const B = window.hubDashBuilder; const wk = B.apply({ source: 'won', f: { period: 'month' } }), wAll = B.apply({ source: 'won', f: { period: 'all' } }), dMon = B.apply({ source: 'deals', f: { period: 'month' } });
    const wd = window.hubLib.wonDeals('2000-01-01', '2999-12-31').length;
    return { dashTotal, anTotal: m[Object.keys(m)[0]], days: t.length, f90n: f90.n, fAlln: fAll.n, wMonth: wk.length, wAll: wAll.length, dMonImp: dMon.filter(x => /^Imported/.test(x.name)).length, wd };
  });
  check('Analytics entries today = Dashboard entries today', r.anTotal === r.dashTotal && r.dashTotal >= 7, JSON.stringify(r));
  check('funnel (90 days) leaves imported deals out', r.f90n <= 3, r.f90n);
  check('funnel (all time) counts imported non-won deals but not imported wins', r.fAlln >= 5 && r.fAlln < 30, r.fAlln);
  check('imported wins are not placed in "This month"', r.wMonth === 0 && r.dMonImp === 0, JSON.stringify([r.wMonth, r.dMonImp]));
  check('imported wins stay in the all-time total', r.wAll >= 60, r.wAll);
  check('wonDeals with a date range leaves imported wins out', r.wd < 5, r.wd);
  const mw = await p.evaluate(() => { const t = new Date(), a = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-01'; return { board: window.hubLib.wonDeals(a, '2999-12-31').length, tracker: window.hubLib.won(a, '2999-12-31').length, all: window.hubLib.wonDeals().length }; });
  check('wins this month match the Won Deals tracker (a deal merely touched again is not a new win)', mw.board === mw.tracker && mw.all >= 61, JSON.stringify(mw));
  await p.evaluate(() => { try { window.hubShow('analytics'); } catch (e) {} }); await p.waitForTimeout(1500);
  await p.evaluate(() => window.hubIns.mount && window.hubIns.mount()); await p.waitForTimeout(1500);
  const txt = await p.evaluate(() => [...document.querySelectorAll('.an-c')].map(c => (c.innerText || '').replace(/\s+/g, ' ')).join(' || '));
  check('Why deals are lost lists the lost deal', /Why deals are lost[^|]*No reason noted/.test(txt) && !/No lost deals recorded/.test(txt), txt.slice(txt.indexOf('Why deals'), txt.indexOf('Why deals') + 120));
  check('Missing info has no e-mail wording and skips imports', !/missing email/.test(txt) && !/Imported (Won|Going)/.test(txt.slice(txt.indexOf('Missing info'), txt.indexOf('Missing info') + 400)), txt.slice(txt.indexOf('Missing info'), txt.indexOf('Missing info') + 200));
  check('Best hours counts calls and tasks without a deal name', /10am 5\d% of [5-9]|10am \d+% of [5-9]/.test(txt), txt.slice(txt.indexOf('Best hours'), txt.indexOf('Best hours') + 100));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
