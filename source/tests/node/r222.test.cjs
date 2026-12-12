// Round 222: Calls / WhatsApp / Tickets lines kept as ONE plain line "Deal – notes | Stage: X | Already in Closed Won All  [time]" are split into deal, notes, stage, link and time (stored data + paste import).
// Usage: node r222.test.cjs <build dir>   (no contact data)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
const L = 'https://app.hubspot.com/contacts/1/record/0-3/';
const seed = { dayEndReport_v6: JSON.stringify({ v: 6, days: {
  '2026-12-01': { shiftStart: '09:00', shiftEnd: '17:00', hours: { '09:00': {
    tasks: [{ id: 't1', deal: '[SIGNUP] Grape Cart', number: L + '111111111', stage: 'Interested', notes: 'x' }],
    calls: ['[SIGNUP] Guraba Mart – Called to ask how to make credit bills | Stage: Going Live  [9:26:17 AM]', 'plain call without stage  [9:30:00 AM]'],
    whatsapp: ['[SIGNUP] Grape Cart – Sent user details | Stage: Going Live  [2:26:17 PM]', '[Signup] Tides Seychelles – Wants a meeting | Stage: Closed Won All | Already in Closed Won All  [9:33:21 AM]'],
    tickets: [], other: [] } } } } }) };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); await ctx.addInitScript(s => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); for (const k in s) localStorage.setItem(k, s[k]); }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(14000);
  const days = () => p.evaluate(() => JSON.parse(localStorage.getItem('dayEndReport_v6')).days);
  let d = await days(); const h = d['2026-12-01'].hours['09:00'];
  const c0 = h.calls[0], c1 = h.calls[1], w0 = h.whatsapp[0], w1 = h.whatsapp[1];
  check('stored call line is split into deal + notes + stage', typeof c0 === 'object' && c0.deal === '[SIGNUP] Guraba Mart' && c0.notes === 'Called to ask how to make credit bills' && c0.stage === 'Going Live' && c0.reason === c0.notes, JSON.stringify(c0));
  check('no stage / time text left in deal or notes', !/Stage:|\[\d+:\d\d/.test(JSON.stringify([c0.deal, c0.notes, w0.deal, w0.notes, w1.deal, w1.notes])));
  check('known deal: HubSpot link filled in', w0.number === L + '111111111' && w0.stage === 'Going Live' && w0.deal === '[SIGNUP] Grape Cart', JSON.stringify(w0));
  check('unknown deal: no link guessed', c0.number === '', c0.number);
  check('Already in Closed Won All kept', w1.stage === 'Closed Won All' && w1.aw === 1 && !w1.plan, JSON.stringify(w1));
  check('exact time kept', w0.at && new Date(w0.at).getHours() === 14 && new Date(w0.at).getMinutes() === 26, String(w0.at));
  check('plain call (no stage) untouched', c1 === 'plain call without stage  [9:30:00 AM]', c1);
  check('task untouched', h.tasks.length === 1 && h.tasks[0].deal === '[SIGNUP] Grape Cart' && h.tasks[0].stage === 'Interested');
  const before = JSON.stringify(d['2026-12-01']);
  await p.evaluate(() => { const w = document.getElementById('fDay').contentWindow; w.repairSupportLines(w.days, w.oldIndex()); w.saveState(); });
  d = await days(); check('second run changes nothing', JSON.stringify(d['2026-12-01']) === before);
  const T = `Day End Report — Wednesday, 9 December 2026
Shift: 11am – 7pm

11am - 12pm
Tasks Completed: 0
  • —
Support Calls: 1
  • [SIGNUP] The Cafesimo – They want to change their name | Stage: Closed Won All | Already in Closed Won All  [3:41:51 PM]
Whatsapp Inquiries: 0
  • —
Tickets Attended: 0
  • —
Other: 0
  • —
─────────────────────`;
  const r = await p.evaluate(async t => { const w = document.getElementById('fDay').contentWindow; w.importReportText(w.pasteReportClean(t)); await new Promise(r => setTimeout(r, 800)); return JSON.parse(localStorage.getItem('dayEndReport_v6')).days['2026-12-09']; }, T);
  const ic = r && r.hours['11:00'].calls[0];
  check('pasted report line is imported as deal + notes + stage', ic && typeof ic === 'object' && ic.deal === '[SIGNUP] The Cafesimo' && ic.notes === 'They want to change their name' && ic.stage === 'Closed Won All' && ic.aw === 1, JSON.stringify(ic));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
