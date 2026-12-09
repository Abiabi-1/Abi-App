// Round 163 data kept; Round 164: period bar, best-hours type filter, wins in the month.
// Usage: node r164.test.cjs <build dir>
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
  await p.evaluate(() => { try { window.hubShow('analytics'); } catch (e) {} }); await p.waitForTimeout(1500);
  await p.evaluate(() => window.hubIns.mount && window.hubIns.mount()); await p.waitForTimeout(1500);
  const R = await p.evaluate(() => { const g = k => window.hubIns.range(k); return { d30: g('30').n, d7: g('7').n, mo: g('month').from.slice(8), all: g('all').all, lm: g('lastmonth').to.slice(8) > '27', btns: [...document.querySelectorAll('#anIns [data-in=per]')].map(b => b.textContent.trim()).join(',') }; });
  check('period ranges: 30 days = 30, 7 days = 7, month starts on 01, last month ends late', R.d30 === 30 && R.d7 === 7 && R.mo === '01' && R.all && R.lm, JSON.stringify(R));
  check('period bar has Today, 7, 30, This month, Last month, 90, This year, All time, Custom', /Today,7 days,30 days,This month,Last month,90 days,This year,All time,Custom/.test(R.btns), R.btns);
  const txt = async () => p.evaluate(() => (document.querySelector('#anIns') || document.body).innerText.replace(/\s+/g, ' '));
  const bhOf = t => { const i = t.indexOf('Best hours'); return t.slice(i, i + 260); };
  let t1 = await txt();
  check('Won in <month> KPI shows the month and matches the Dashboard', new RegExp('Won in ' + new Date().toLocaleString('en', { month: 'long' }) + ' ' + '\\d+').test(t1), t1.slice(0, 300));
  const kpiWon = await p.evaluate(() => { const k = [...document.querySelectorAll('#anIns .an-k')].find(x => /^Won in /i.test(x.innerText)); return k ? +k.querySelector('b').textContent : -1; });
  const dashWm = await p.evaluate(() => window.hubDash.data().wm);
  check('Won in <month> number = Dashboard won this month', kpiWon === dashWm, kpiWon + ' vs ' + dashWm);
  const pick = async (sel, txtv) => { await p.evaluate(([s2, v]) => { const b = [...document.querySelectorAll(s2)].find(x => x.textContent.trim() === v); b && b.click(); }, [sel, txtv]); await p.waitForTimeout(500); };
  await pick('#anIns [data-in=bht]', 'Calls'); let t2 = bhOf(await txt());
  check('Best hours: Calls shows 2 entries at 10am', /10am[^%]*2 entries/.test(t2), t2);
  await pick('#anIns [data-in=bht]', 'WhatsApp'); t2 = bhOf(await txt());
  check('Best hours: WhatsApp shows 1 entry', /10am[^%]*1 entry/.test(t2), t2);
  await pick('#anIns [data-in=bht]', 'Support'); t2 = bhOf(await txt());
  check('Best hours: Support shows 1 entry', /10am[^%]*1 entry/.test(t2), t2);
  await pick('#anIns [data-in=bht]', 'Tasks'); t2 = bhOf(await txt());
  check('Best hours: Tasks shows 3 entries', /10am[^%]*3 entries/.test(t2), t2);
  await pick('#anIns [data-in=bht]', 'Calls'); await pick('#anIns [data-in=bhm]', 'Answered'); t2 = bhOf(await txt());
  check('Best hours: Calls answered = 1 of 2', /10am[^%]*50% answered of 2/.test(t2), t2);
  await pick('#anIns [data-in=bhm]', 'All entries'); await pick('#anIns [data-in=bht]', 'All');
  await pick('#anIns [data-in=per]', 'Custom');
  await p.evaluate(t => { const set = (k, v) => { const i = document.querySelector('#anIns [data-in=cr][data-k=' + k + ']'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }; set('from', t); set('to', t); }, today);
  await p.waitForTimeout(700);
  const ent = await p.evaluate(() => { const k = [...document.querySelectorAll('#anIns .an-k')].find(x => /^Entries,/i.test(x.innerText)); return k ? +k.querySelector('b').textContent : -1; });
  check('Custom range today..today: entries = Dashboard today', ent === r.dashTotal, ent + ' vs ' + r.dashTotal);
  await p.evaluate(() => { const i = document.querySelector('#anIns [data-in=cr][data-k=from]'); i.value = '2000-01-01'; i.dispatchEvent(new Event('change', { bubbles: true })); const j = document.querySelector('#anIns [data-in=cr][data-k=to]'); j.value = '2000-01-31'; j.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(700);
  const t3 = await txt();
  check('Custom range in the past shows no entries and no wins', /Entries, 2000-01-01 to 2000-01-31 0/i.test(t3) && /Won, 2000-01-01 to 2000-01-31 0/i.test(t3), t3.slice(0, 400));
  await pick('#anIns [data-in=per]', '30 days'); await p.waitForTimeout(500); const t4 = await txt();
  check('30 days: Wins per weekday, Entries by type and Win rate cards exist', /Wins per weekday/i.test(t4) && /Entries by type/i.test(t4) && /Win rate/i.test(t4), t4.slice(0, 200));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
