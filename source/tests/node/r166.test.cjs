// Round 166: Analytics shows true data only (undated imports, Day End entry totals, lost reasons, missing info).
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
for (let i = 0; i < 3000; i++) man.push({ imp: 1, id: 'bulk' + i, name: 'Bulk Imported Deal ' + (1000 + i) + ' Trading', number: LK(90000000000 + i), pipeline: 'sales', stage: i % 3 ? 'No response' : 'Interested', ts: Date.now() });
man.push({ id: 'l1', name: 'Lost One', number: LK(82000000001), pipeline: 'sales', stage: 'Closed Lost All', ts: Date.now() });
const days = { v: 6, days: { [today]: { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': {
  tasks: [{ id: 'tw', deal: 'Old Winner', number: LK(84000000001), notes: 'already won earlier', stage: 'Closed Won All', aw: 1 }, { id: 't1', deal: 'Real Deal', number: LK(83000000001), notes: 'talked, call 7771234 or mail abi@example.com tomorrow', stage: 'Lead' }, { id: 't2', deal: '', number: '', notes: 'did not pick up', stage: '' }],
  calls: ['plain call one', 'plain call two did not pick up'], whatsapp: ['wa one'], tickets: ['[T] a ticket'], other: ['other one'] } } } } };
(async () => {
  const b = await H.chromium.launch(), sb = H.fakeSupabase();
  const ctx = await H.context(b, { supabase: sb, init: { fn: a => { if (localStorage.getItem('__seeded')) return; localStorage.setItem('__seeded', '1'); localStorage.setItem('dayEndReport_v6', a.days); localStorage.setItem('deals_v1', a.man); }, arg: { days: JSON.stringify(days), man: JSON.stringify({ manual: man }) } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.addInitScript(() => { window.__lt = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }); } catch (e) {} });
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  const has = await p.evaluate(() => ({ tab: !!document.querySelector('#bar .tab[data-t=reports]'), view: !!document.getElementById('reportsView'), api: !!window.hubR165 }));
  check('Reports tab, view and API exist', has.tab && has.view && has.api, JSON.stringify(has));
  await p.evaluate(() => window.hubShow('reports')); await p.waitForTimeout(1200);
  const R = (o) => p.evaluate(o => { const r = window.hubR165.set(o); return { cols: r.cols, rows: r.rows, total: r.total, kpi: r.kpi }; }, o);
  const types = await p.evaluate(() => window.hubR165.types());
  check('13 reports incl. detail, deal, perf', ['detail', 'deal', 'perf'].every(t => types.includes(t)) && types.length === 14, types.join());
  // 1 detailed
  const dt = await R({ type: 'detail', per: 'today' });
  check('Detailed lists every entry (3 tasks + 2 calls + 1 WhatsApp + 1 ticket + 1 other = 8)', dt.rows.length === 8, dt.rows.length);
  check('Detailed row = date, hour, type, deal, notes, stage', dt.rows[0].length === 6 && dt.rows.every(r => r[0] === today && r[1] === '10 am'), JSON.stringify(dt.rows[0]));
  const mk = await p.evaluate(() => window.hubR165.mask('call 7771234 or +960 777 1234 mail abi@example.com see https://app-na2.hubspot.com/contacts/6294249/record/0-3/80000000001 ok 3 pm 2026'));
  check('Masking hides numbers and e-mails but keeps HubSpot links and times', !/7771234|777 1234|@example/.test(mk) && /\[number\]/.test(mk) && /\[e-mail\]/.test(mk) && /record\/0-3\/80000000001/.test(mk) && /3 pm 2026/.test(mk), mk);
  check('Detailed export has no numbers or e-mails', !/7771234|@example/.test(JSON.stringify(dt.rows)), '');
  const dc = await p.evaluate(() => { document.querySelector('#reportsView [data-rp=inc][data-k=t]').click(); return 0; });
  await p.evaluate(() => { const c = document.querySelector('#reportsView [data-rp=inc][data-k=t]'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(300);
  const dn = await p.evaluate(() => window.hubR165.last().rows.length);
  check('Unticking Tasks removes the 3 task rows', dn === 5, dn);
  await p.evaluate(() => { const c = document.querySelector('#reportsView [data-rp=inc][data-k=t]'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); });
  const dsum = await p.evaluate(() => { const a = window.hubR165.set({ type: 'daily', per: 'today' }).rows[0][1]; const b = window.hubR165.set({ type: 'detail', per: 'today' }).rows.length; return [a, b]; });
  check('Detailed rows = Day End summary entries (' + dsum.join(' vs ') + ')', dsum[0] === dsum[1], dsum.join());
  // 2 deal history
  const d1 = await R({ type: 'deal', per: 'all', dk: '', dq: '' });
  check('Deal history overview lists deals with entries, link column, no numbers', d1.rows.length >= 2 && d1.cols.length === 6 && d1.rows.every(r => r.length === 6) && d1.total[0] === d1.rows.reduce((a, r) => a + r[1], 0), JSON.stringify(d1.rows.slice(0, 3)));
  const d2 = await R({ type: 'deal', per: 'all', dk: 'Real Deal', dq: '' });
  check('Deal history of one deal = its timeline', d2.rows.length === 1 && d2.rows[0][3] === 'Lead' && /talked/.test(d2.rows[0][4]), JSON.stringify(d2.rows));
  const d3 = await R({ type: 'deal', per: 'custom', from: '2000-01-01', to: '2000-01-02', dk: '', dq: '' });
  check('Deal history in an empty period is empty', d3.rows.length === 0, d3.rows.length);
  await p.evaluate(() => window.hubR165.set({ type: 'deal', per: 'all', dk: '', dq: 'real' }));
  const pick = await p.evaluate(() => { const b = document.querySelector('#reportsView [data-rp=pickdeal]'); if (!b) return null; const t = b.textContent; b.click(); return t; });
  await p.waitForTimeout(300);
  const pk = await p.evaluate(() => ({ chip: (document.querySelector('#reportsView .rp-dk') || {}).textContent, rows: window.hubR165.last().rows.length }));
  check('Search box finds a deal, picking it opens its history', pick && /Real Deal/.test(pick) && /Real Deal/.test(pk.chip || '') && pk.rows === 1, JSON.stringify([pick, pk]));
  await p.evaluate(() => document.querySelector('#reportsView [data-rp=cleardeal]').click());
  check('Clearing the deal returns to the overview', await p.evaluate(() => window.hubR165.last().rows.length >= 2));
  // 3 performance
  const wd = await R({ type: 'perf', per: 'all', pg: 'weekday' });
  const dy = await R({ type: 'daily', per: 'all', g: 'day' });
  check('Performance by weekday: entries total = Day End summary', wd.total[1] === dy.total[0] && wd.rows.length >= 1 && wd.rows.every(r => r.length === wd.cols.length), wd.total[1] + ' vs ' + dy.total[0]);
  const wdn = await R({ type: 'perf', per: 'today', pg: 'weekday' });
  const dow = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][(new Date().getDay() + 6) % 7];
  check('Performance today lands on ' + dow + ' with average = entries', wdn.rows.length === 1 && wdn.rows[0][0] === dow && wdn.rows[0][3] === wdn.rows[0][2], JSON.stringify(wdn.rows));
  const hr = await R({ type: 'perf', per: 'today', pg: 'hour' });
  check('Performance by hour: 10 am has the entries, cells match columns', hr.rows.length === 1 && hr.rows[0][0] === '10 am' && hr.rows[0][1] >= 7 && hr.rows.every(r => r.length === hr.cols.length) && hr.total.length === hr.cols.length - 1, JSON.stringify(hr.rows));
  // 4 search + groups
  await p.evaluate(() => window.hubR165.set({ type: 'daily', per: '7', rq: '' }));
  await p.evaluate(() => { const b = document.querySelector('#reportsView [data-rp=home]'); if (b) b.click(); }); await p.waitForTimeout(400);
  const gh = await p.evaluate(() => [...document.querySelectorAll('#reportsView .rp-gh')].map(x => x.textContent).join());
  check('Report list has topic headings', gh === 'Day End,Sales,Deals,Support', gh);
  await p.evaluate(() => { const i = document.querySelector('#reportsView [data-rp=rq]'); i.focus(); i.value = 'lost'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(500);
  const sr = await p.evaluate(() => ({ pills: [...document.querySelectorAll('#reportsView .rp-c')].map(x => x.textContent), focus: document.activeElement && document.activeElement.getAttribute('data-rp') }));
  check('Search “lost” shows only Lost & churn and keeps typing focus', sr.pills.length === 1 && /Lost/.test(sr.pills[0]) && sr.focus === 'rq', JSON.stringify(sr));
  await p.evaluate(() => { const i = document.querySelector('#reportsView [data-rp=rq]'); i.value = 'zzzzqq'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(500);
  check('Search with no match says so', await p.evaluate(() => /No report matches/.test(document.getElementById('reportsView').textContent)));
  await p.evaluate(() => window.hubR165.set({ rq: '' }));
  // 5 download panel
  await p.evaluate(() => window.hubR165.set({ type: 'daily', per: 'all' }));
  const pn = await p.evaluate(() => ({ inc: /Options/.test(document.getElementById('reportsView').textContent), dl: [...document.querySelectorAll('#reportsView .rp-xr')].map(x => x.getAttribute('data-rp')) }));
  check('Options card and export rows (PDF, Print, CSV, XLSX, detailed CSV, Copy)', pn.inc && pn.dl.join() === 'pdf,print,csv,xlsx,dcsv,copy', pn.dl.join());
  const dlTry = async sel => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.evaluate(s => document.querySelector(s).click(), sel)]); return d ? d.suggestedFilename() : null; };
  await p.evaluate(() => window.hubR165.set({ type: 'daily', per: 'all' }));
  const f1 = await dlTry('#reportsView .rp-xd[data-rp=xlsx]'), f2 = await dlTry('#reportsView .rp-xd[data-rp=dcsv]');
  check('Download row gives Excel', /^Day End summary .*\.xlsx$/.test(f1 || ''), f1);
  check('Detailed CSV download', /^Day End detailed .*\.csv$/.test(f2 || ''), f2);
  await p.evaluate(() => window.hubR165.set({ type: 'daily', per: 'all', tt: 1 }));
  const m1 = await p.evaluate(() => window.hubR165.matrix().length);
  await p.evaluate(() => { const c = document.querySelector('#reportsView [data-rp=tot]'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); });
  const m2 = await p.evaluate(() => window.hubR165.matrix().length);
  check('Total-row switch removes the total row from downloads', m1 - m2 === 1, m1 + ' ' + m2);
  await p.evaluate(() => window.hubR165.set({ tt: 1 }));
  // saved report keeps new options
  await p.evaluate(() => { window.hubR165.set({ type: 'perf', per: '30', pg: 'hour' }); window.hubR165.save('Hours 30'); });
  await p.waitForTimeout(300);
  await p.evaluate(() => window.hubR165.set({ type: 'daily', per: 'all' }));
  await p.evaluate(() => { const h = document.querySelector('#reportsView [data-rp=home]'); if (h) h.click(); }); await p.waitForTimeout(200);
  await p.evaluate(() => { const g = document.querySelector('#reportsView [data-rp=seg][data-v=saved]'); if (g) g.click(); }); await p.waitForTimeout(200);
  await p.evaluate(() => [...document.querySelectorAll('#reportsView [data-rp=open]')].filter(b => /Hours 30/.test(b.textContent))[0].click());
  const sp = await p.evaluate(() => ({ t: document.querySelector('#reportsView .rp-title b').textContent, h: window.hubR165.last().cols[0] }));
  check('Saved Performance by hour reopens with its option', sp.t === 'Performance' && sp.h === 'Hour', JSON.stringify(sp));
  // phone: no sideways overflow
  await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(600);
  const ov = await p.evaluate(() => { const out = []; ['daily', 'detail', 'deal', 'perf'].forEach(t => { window.hubR165.set({ type: t, per: 'all' }); const v = document.getElementById('reportsView'); const bad = [...v.querySelectorAll('.rp-card,.rp-title,.rp-act,.rp-q,.rp-dls,.rp-ks')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => e.className); out.push(t + ':' + (v.scrollWidth - v.clientWidth) + ':' + bad.join('/')); }); return out; });
  check('Phone 390 px: no box wider than the screen, no sideways scroll on the page', ov.every(x => { const q = x.split(':'); return +q[1] <= 1 && !q[2]; }), ov.join(' '));
  await p.setViewportSize({ width: 1280, height: 800 });
  // lag
  const lag = await p.evaluate(async () => { window.__lt.length = 0; const out = {}; for (const t of ['detail', 'deal', 'perf']) { const a = performance.now(); window.hubR165.set({ type: t, per: 'all', dk: '', dq: '', pg: 'hour' }); out[t] = Math.round(performance.now() - a); await new Promise(r => setTimeout(r, 30)); } const a = performance.now(); window.hubR165.set({ type: 'deal', dq: 're' }); out.search = Math.round(performance.now() - a); out.long = Math.max.apply(null, window.__lt.concat([0])); return out; });
  check('new reports and the deal search build fast on 3,000+ deals ' + JSON.stringify(lag), lag.detail < 300 && lag.deal < 300 && lag.perf < 300 && lag.search < 300 && lag.long < 600, JSON.stringify(lag));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
