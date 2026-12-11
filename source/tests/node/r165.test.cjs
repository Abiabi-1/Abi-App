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
for (let i = 0; i < 3000; i++) man.push({ imp: 1, id: 'bulk' + i, name: 'Bulk Imported Deal ' + (1000 + i) + ' Trading', number: LK(90000000000 + i), pipeline: 'sales', stage: i % 3 ? 'No response' : 'Interested', ts: Date.now() });
man.push({ id: 'l1', name: 'Lost One', number: LK(82000000001), pipeline: 'sales', stage: 'Closed Lost All', ts: Date.now() });
const days = { v: 6, days: { [today]: { shiftStart: '10:00', shiftEnd: '14:00', hours: { '10:00': {
  tasks: [{ id: 'tw', deal: 'Old Winner', number: LK(84000000001), notes: 'already won earlier', stage: 'Closed Won All', aw: 1 }, { id: 't1', deal: 'Real Deal', number: LK(83000000001), notes: 'talked', stage: 'Lead' }, { id: 't2', deal: '', number: '', notes: 'did not pick up', stage: '' }],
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
  const vis = await p.evaluate(() => ({ shown: getComputedStyle(document.getElementById('reportsView')).display, an: getComputedStyle(document.getElementById('analyticsView')).display, tabOn: document.querySelector('#bar .tab.active').dataset.t }));
  check('hubShow(reports) shows only Reports', vis.shown === 'block' && vis.an === 'none' && vis.tabOn === 'reports', JSON.stringify(vis));
  const types = await p.evaluate(() => window.hubR165.types());
  check('13 report types (10 + detail, deal, perf)', types.length === 14, types.join());
  const all = await p.evaluate(types => { const out = {}; types.forEach(t => { const a = performance.now(); const r = window.hubR165.set({ type: t, per: 'all', g: 'day' }); out[t] = { rows: r.rows.length, cols: r.cols.length, ok: r.rows.every(x => x.length === r.cols.length), ms: Math.round(performance.now() - a), totalOk: !r.total || r.total.length === r.cols.length - 1 }; }); return out; }, types);
  Object.keys(all).forEach(t => check('report ' + t + ': rows have the right number of cells' + (all[t].rows ? '' : ' (empty ok)'), all[t].ok && all[t].totalOk, JSON.stringify(all[t])));
  check('Won deals (all time) lists the imported wins', all.sales.rows >= 60, all.sales.rows);
  check('Pipeline has stages', all.pipeline.rows >= 3, all.pipeline.rows);
  const t1 = await p.evaluate(() => { const r = window.hubR165.set({ type: 'daily', per: 'today', g: 'day' }); const d = window.hubDash.data().today; return { e: r.rows.length ? r.rows[0][1] : 0, dash: d.tasks + d.calls + d.whatsapp + d.tickets + d.other }; });
  check('Day End summary today = Dashboard today', t1.e === t1.dash && t1.dash >= 7, JSON.stringify(t1));
  const hh = await p.evaluate(() => { const r = window.hubR165.set({ type: 'hourly', per: 'today' }); return r.rows.map(x => x[0] + ':' + x[1]).join(); });
  check('Hourly: 10 am has the day entries', /10 am:\d+/.test(hh), hh);
  const cr = await p.evaluate(t => { window.hubR165.set({ type: 'daily', per: 'custom', from: '2000-01-01', to: '2000-01-31' }); const e = document.querySelector('#reportsView .rp-empty'); const one = window.hubR165.set({ type: 'daily', per: 'custom', from: t, to: t }); return { empty: !!e, one: one.rows.length, label: one.label }; }, today);
  check('Custom range in the past is empty; one day = that day', cr.empty && cr.one === 1 && cr.label === today, JSON.stringify(cr));
  const gw = await p.evaluate(() => { const d = window.hubR165.set({ type: 'daily', per: 'all', g: 'day' }), w = window.hubR165.set({ type: 'daily', per: 'all', g: 'week' }), m = window.hubR165.set({ type: 'daily', per: 'all', g: 'month' }); return [d.total[0], w.total[0], m.total[0]]; });
  check('Grouping by week / month keeps the same total', gw[0] === gw[1] && gw[1] === gw[2] && gw[0] > 0, gw.join());
  // saved reports
  await p.evaluate(() => { window.hubR165.set({ type: 'sales', per: '30', g: 'day' }); window.hubR165.save('Wins last 30'); });
  await p.waitForTimeout(400);
  let sv = await p.evaluate(() => window.hubR165.saved());
  check('Saved report stored with type and relative period', sv.length === 1 && sv[0].name === 'Wins last 30' && sv[0].type === 'sales' && sv[0].per === '30', JSON.stringify(sv));
  await p.reload(); await p.waitForTimeout(7000);
  await p.evaluate(() => window.hubShow('reports')); await p.waitForTimeout(1200);
  await p.evaluate(() => { const h = document.querySelector('#reportsView [data-rp=home]'); if (h) h.click(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const g = document.querySelector('#reportsView [data-rp=seg][data-v=saved]'); if (g) g.click(); }); await p.waitForTimeout(300);
  const pill = await p.evaluate(() => { const b = [...document.querySelectorAll('#reportsView [data-rp=open]')][0]; if (!b) return null; b.click(); return true; });
  await p.waitForTimeout(600);
  const after = await p.evaluate(() => ({ title: document.querySelector('#reportsView .rp-title b').textContent, per: document.querySelector('#reportsView .rp-per .on').textContent }));
  check('Saved report survives a reload and reopens', pill && after.title === 'Won deals' && after.per === '30 days', JSON.stringify(after));
  const sh = await p.evaluate(() => window.hubR165.saved().length); const synced = await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => k === 'hub_r165_saved')));
  check('Saved reports key exists', sh === 1 && /hub_r165_saved/.test(synced), synced);
  // exports
  await p.evaluate(() => window.hubR165.set({ type: 'sales', per: 'all' }));
  const dlTry = async kind => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.evaluate(k => window.hubR165.exportAs(k), kind)]); return d ? d.suggestedFilename() : null; };
  const fx = await dlTry('xlsx'), fc = await dlTry('csv'), fp = await dlTry('pdf');
  check('Excel download has a clean name', /^Won deals .*\.xlsx$/.test(fx || ''), fx);
  check('CSV download', /\.csv$/.test(fc || ''), fc);
  check('PDF download', /\.pdf$/.test(fp || ''), fp);
  const csv = await p.evaluate(() => window.hubR165.matrix().slice(0, 2).map(r => r.join(',')).join('|'));
  check('Export matrix starts with the header', /^Date,Deal,Plan,Billing,Price\|/.test(csv), csv);
  const priv = await p.evaluate(() => JSON.stringify(window.hubR165.matrix()));
  check('Export has no phone numbers or e-mails', !/@[a-z0-9-]+\.[a-z]{2,}/i.test(priv) && !/\+?\d[\d ()-]{8,}\d/.test(priv.replace(/\d{4}-\d{2}-\d{2}/g, '')), priv.slice(0, 200));
  // lag budget on a 3,000+ deal account
  const lag = await p.evaluate(async () => {
    const res = { render: {}, sw: [] }; window.__lt.length = 0;
    for (const t of window.hubR165.types()) { const a = performance.now(); window.hubR165.set({ type: t, per: '30' }); res.render[t] = Math.round(performance.now() - a); await new Promise(r => setTimeout(r, 30)); }
    for (const s of ['analytics', 'reports', 'dashboard', 'dealboard', 'tasks', 'tickets', 'day', 'reports']) { const a = performance.now(); window.hubShow(s); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); res.sw.push(s + ':' + Math.round(performance.now() - a)); await new Promise(r => setTimeout(r, 250)); }
    const a2 = performance.now(); window.hubShow('analytics'); await new Promise(r => setTimeout(r, 900)); res.an = Math.round(performance.now() - a2); res.long = window.__lt.slice(); return res;
  });
  const mx = Math.max.apply(null, Object.values(lag.render));
  check('every report builds in under 400 ms on 3,000+ deals (slowest ' + mx + ' ms)', mx < 400, JSON.stringify(lag.render));
  const swMax = Math.max.apply(null, lag.sw.map(x => +x.split(':')[1]));
  check('section switching under 700 ms each (slowest ' + swMax + ' ms)', swMax < 700, lag.sw.join(' '));
  const lt = Math.max.apply(null, lag.long.concat([0]));
  check('no single long task over 900 ms while using Reports and switching sections (longest ' + lt + ' ms)', lt < 900, JSON.stringify(lag.long));
  console.log('LAG', JSON.stringify(lag));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
