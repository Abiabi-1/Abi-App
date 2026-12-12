// R229: a report copied from a chat app (sender + time stamp lines, one part without the date header) imports on the right day. Usage: node r229.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 500))); if (!ok) fails++; };
const L = 'https://app.hubspot.com/contacts/1/record/0-3/';
const seed = { dayEndReport_v6: JSON.stringify({ v: 6, days: { '2026-10-01': { date: '2026-10-01', shiftStart: '11:00', shiftEnd: '19:00', hours: { '11:00': { tasks: [
  { id: 's1', deal: '[SIGNUP] Mrchips', number: L + '111111111', stage: 'Interested', notes: 'x' },
  { id: 's2', deal: '[Lead] univa pvt ltd', number: L + '222222222', stage: 'Closed Won All', notes: 'x' },
  { id: 's3', deal: '[SIGNUP] Qahwa Brew', number: L + '333333333', stage: 'Demo Completed', notes: 'x' } ], calls: [], whatsapp: [], tickets: [], other: [] } } } } }) };
const TXT = `Tester, [Oct 29, 2026 at 11:02 PM]
7pm - 8pm
Tasks Completed: 3
  • +960-700-0001: [SIGNUP] Mrchips, Switched off
  • +960-700-0002: [SIGNUP] Grab corner, They said they will open around Nov 15th and asked to call then.
  • +960-700-0003: [SIGN UP] Dihsan Traders, Called to confirm meeting
Support Calls: 0
  • —
Whatsapp Inquiries: 0
  • —
Tickets Attended: 0
  • —
Other: 0
  • —

9pm - 10pm
Tasks Completed: 0
  • —
Support Calls: 0
  • —
Whatsapp Inquiries: 0
  • —
Tickets Attended: 1
  • [[TRAINING/BARCODE] DIHSAN TRADERS] Customer wanted smaller barcodes. Adjusted.
Other: 1
  • Left for the meeting at 8:40

─────────────────────
Totals
Tasks Completed: 57

Tester, [Oct 29, 2026 at 11:02 PM]
Day End Report — Thursday, 29 October 2026
Shift: 3pm – 11pm

3pm - 4pm
Tasks Completed: 1
  • +960-700-0004: [SIGNUP] Qahwa Brew, Called to confirm meeting
Support Calls: 0
  • —
Whatsapp Inquiries: 0
  • —
Tickets Attended: 0
  • —
Other: 0
  • —

4pm - 5pm
Tasks Completed: 2
  • +960-700-0005, +960-700-0006: [SIGNUP] Florentia Cafe' & Bistro, +960-700-0005 - Did not pick up  +960-700-0006 - No issues with the app
  • +960-700-0007: [Lead] univa pvt ltd, Called to confirm meeting
Support Calls: 0
  • —
Whatsapp Inquiries: 0
  • —
Tickets Attended: 0
  • —
Other: 0
  • —
`;
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); await ctx.addInitScript(s => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); for (const k in s) localStorage.setItem(k, s[k]); }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(4000);
  const r = await p.evaluate(async t => { const w = document.getElementById('fDay').contentWindow; w.importReportText(w.pasteReportClean(t)); await new Promise(r => setTimeout(r, 800)); const raw = localStorage.getItem('dayEndReport_v6'); const toast = (w.document.getElementById('toast') || {}).textContent; return { days: JSON.parse(raw).days, raw, toast }; }, TXT);
  const keys = Object.keys(r.days).sort(); const d = r.days['2026-10-29'] || { hours: {} }; const hk = Object.keys(d.hours).sort();
  const cnt = k => Object.values((r.days[k] || { hours: {} }).hours).reduce((a, h) => a + ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].reduce((x, t) => x + (h[t] || []).length, 0), 0);
  check('every entry lands on 29 October (today stays empty), 8 entries', cnt('2026-10-29') === 8 && cnt('2026-12-12') === 0, [cnt('2026-10-29'), cnt('2026-12-12'), r.toast].join(' | '));
  check('hours 15, 16, 17?, 19, 21 exist', ['15:00', '16:00', '19:00', '21:00'].every(h => hk.indexOf(h) >= 0), hk.join());
  const t19 = (d.hours['19:00'] || {}).tasks || [], t16 = (d.hours['16:00'] || {}).tasks || [], t15 = (d.hours['15:00'] || {}).tasks || [];
  check('7 PM: 3 tasks, Mrchips linked with stage', t19.length === 3 && /Mrchips/i.test(t19[0].deal) && t19[0].number === L + '111111111' && t19[0].stage === 'Interested', JSON.stringify(t19));
  check('unknown deal imported by name, note kept', t19[1] && /Grab corner/i.test(t19[1].deal) && /Nov 15th/.test(t19[1].notes) && !t19[1].number, JSON.stringify(t19[1]));
  check('Qahwa Brew linked (3 PM)', t15[0] && /Qahwa Brew/i.test(t15[0].deal) && t15[0].number === L + '333333333', JSON.stringify(t15[0]));
  check('univa pvt ltd linked (4 PM)', t16.some(x => /univa/i.test(x.deal) && x.number === L + '222222222'), JSON.stringify(t16));
  check('ticket + other imported (9 PM)', ((d.hours['21:00'] || {}).tickets || []).length === 1 && ((d.hours['21:00'] || {}).other || []).length === 1, JSON.stringify(d.hours['21:00']));
  check('shift of the day = 3 PM – 11 PM', d.shiftStart === '15:00' && d.shiftEnd === '23:00', d.shiftStart + '-' + d.shiftEnd);
  check('no phone numbers stored', !/960[-\s]?\d{3}[-\s]?\d{4}/.test(r.raw) && !/\+?\d{7,}/.test(r.raw.replace(/https:\/\/app\.hubspot\.com\/contacts\/1\/record\/0-3\/\d+/g, '').replace(/"(at|ts|id|v|updated)":\d+/g, '')), (r.raw.match(/.{20}\+?\d{7,}.{10}/) || [])[0]);
  check('no page errors', !errs.length, errs.join('|'));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
