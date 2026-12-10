// R170: after a paste import, a pop-up offers "sync HubSpot link and deal stage" from the shared pool. Dummy data only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
const L = 'https://app.hubspot.com/contacts/1/record/0-3/';
const seed = { dayEndReport_v6: JSON.stringify({ v: 6, days: { '2026-11-20': { shiftStart: '11:00', shiftEnd: '19:00', hours: { '11:00': { tasks: [
  { id: 'o1', deal: 'Snapbite', number: '', stage: 'Lead', notes: 'old entry' },
  { id: 'o2', deal: 'Unknown Place', number: '', stage: 'Lead', notes: 'no pool' } ] } } } } }) };
const REP = `Day End Report — Wednesday, 9 December 2026
Shift: 11am – 7pm

11am - 12pm
Tasks Completed: 3
  • NA: Snapbite, called back | Stage: Lead
  • NA: House of Cakes, demo done | Stage: Lead
  • NA: Nowhere Ltd, asked price | Stage: Lead
Support Calls: 0
  • —
Whatsapp Inquiries: 0
  • —
Tickets Attended: 0
  • —
Other: 0
  • —
─────────────────────`;
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); await ctx.addInitScript(s => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); for (const k in s) localStorage.setItem(k, s[k]); }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(4000);
  await p.evaluate(L => { window.hubPool.entries = () => [{ name: 'Snapbite', links: [L + '111'], stage: 'Going Live' }, { name: 'House of Cakes', links: [L + '222'], stage: 'Closed Won All' }]; }, L);
  const day = k => p.evaluate(k => JSON.parse(localStorage.getItem('dayEndReport_v6')).days, k);
  await p.evaluate(async t => { const w = document.getElementById('fDay').contentWindow; w.importReportText(t); await new Promise(r => setTimeout(r, 600)); }, REP);
  let pop = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; const e = w.document.getElementById('r170Sync'); return e ? e.textContent : ''; });
  check('pop-up appears after the paste', /Sync HubSpot link and deal stage/.test(pop) && /Sync this import \(3\)/.test(pop) && /Sync all previous entries/.test(pop), pop);
  let d = await day(); let t = d['2026-12-09'].hours['11:00'].tasks;
  check('before pressing: entries unchanged', t[0].stage === 'Lead' && !t[0].number, JSON.stringify(t[0]));
  await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; [...w.document.querySelectorAll('#r170Sync button')].find(x => /Sync this import/.test(x.textContent)).click(); });
  await p.waitForTimeout(800);
  d = await day(); t = d['2026-12-09'].hours['11:00'].tasks;
  check('imported: link + latest stage set', t[0].number === L + '111' && t[0].stage === 'Going Live', JSON.stringify(t[0]));
  check('imported: won deal marked already-won', t[1].stage === 'Closed Won All' && t[1].aw === 1 && t[1].number === L + '222', JSON.stringify(t[1]));
  check('imported: unknown deal untouched', t[2].stage === 'Lead' && !t[2].number, JSON.stringify(t[2]));
  const o = d['2026-11-20'].hours['11:00'].tasks;
  check('older entry not touched by "this import"', o[0].stage === 'Lead' && !o[0].number, JSON.stringify(o[0]));
  const res = await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; return w.document.getElementById('r170Sync') ? w.document.getElementById('r170Sync').textContent : ''; });
  check('result line shown', /2 links added, 2 stages updated/.test(res), res);
  await p.evaluate(async () => { const w = document.getElementById('fDay').contentWindow; await w.__r170Sync('all'); });
  await p.waitForTimeout(300);
  d = await day(); const o2 = d['2026-11-20'].hours['11:00'].tasks;
  check('all previous: old entry linked + staged', o2[0].number === L + '111' && o2[0].stage === 'Going Live', JSON.stringify(o2[0]));
  check('all previous: unknown deal still untouched', o2[1].stage === 'Lead' && !o2[1].number);
  // lag: 6000 entries
  const lag = await p.evaluate(async L => { const w = document.getElementById('fDay').contentWindow; const dd = w.days; for (let i = 0; i < 60; i++) { const k = '2025-01-' + String(i % 28 + 1).padStart(2, '0'); const day = w.getDay ? w.getDay(k) : null; if (!day) continue; day.hours['11:00'] = day.hours['11:00'] || { tasks: [], calls: [], whatsapp: [], tickets: [], other: [] }; for (let j = 0; j < 100; j++) day.hours['11:00'].tasks.push({ id: 'x' + i + '_' + j, deal: j % 2 ? 'Snapbite' : 'Deal ' + j, number: '', stage: 'Lead', notes: 'n' }); }
    let worst = 0, last = performance.now(); const iv = setInterval(() => { const n = performance.now(); worst = Math.max(worst, n - last); last = n; }, 10); const t0 = performance.now(); await w.__r170Sync('all'); const total = performance.now() - t0; clearInterval(iv); return { total: Math.round(total), worst: Math.round(worst) }; }, L);
  check('6,000 entries sync: no single block over 150 ms', lag.worst < 150, JSON.stringify(lag));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
