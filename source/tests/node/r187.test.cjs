// Round 187: pasting the peer template (Day end report d/m/yy) imports into the right hours, links deals by fuzzy name, never imports phone numbers.
// Usage: node r187.test.cjs <build dir>   (dummy contact heads only: 0000000 / x@example.test)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 400))); if (!ok) fails++; };
const L = 'https://app.hubspot.com/contacts/1/record/0-3/';
const seed = { dayEndReport_v6: JSON.stringify({ v: 6, days: {
  '2026-12-01': { shiftStart: '11:00', shiftEnd: '19:00', hours: { '11:00': { tasks: [
    { id: 's1', deal: 'Wellco Private Limited', number: L + '111111111', stage: 'Interested', notes: 'first call' },
    { id: 's2', deal: 'Moolu Mart', number: L + '222222222', stage: 'Demo Completed', notes: 'demo' },
    { id: 's5', deal: 'Gold Mart Male', number: L + '444444444', stage: 'Closed Won All', notes: 'won', plan: 'Starter', billing: 'Monthly', price: '39' },
    { id: 's6', deal: 'Blue Cafe North', number: L + '555555555', stage: 'Lead', notes: 'x' },
    { id: 's7', deal: 'Blue Cafe South', number: L + '666666666', stage: 'Lead', notes: 'x' } ] } } },
  '2026-12-05': { shiftStart: '11:00', shiftEnd: '19:00', hours: { '11:00': { tasks: [
    { id: 's3', deal: 'House of Cakes', number: L + '222222222', stage: 'Going Live', notes: 'training booked' },
    { id: 's4', deal: 'Ahmed Ibrahim Didi', number: L + '333333333', stage: 'Demo Completed', notes: 'x' } ] } } } } }) };
const TPL = `Day end report 9/12/26

11:00 – 12:00 PM
 • Support Calls: 2
 • +9607000000 - asked how to print a bill
 • 7000001 - wants the price list
 • Completed Tasks: 2
 • wellco pvt ltd - meeting confirmed for 2pm
 • moolu mrat - meeting confirmed
 • WhatsApp Inquiries: 1
 • Sunny Cafe (asked about the demo)
 • Meetings Attended: 0
 • [Meeting Type – if any]
⸻
12:00 – 1:00 PM
 • Support Calls: 0
 • [Client Name] ([Issue])
 • Completed Tasks: 1
 • orange - not a number in use
 • WhatsApp Inquiries: 0
 • [Client Name] ([Inquiry])
 • Meetings Attended: 1
 • Yumna - online demo completed
⸻
3:30 – 5:00 PM • Break
⸻
7:00 – 9:30 PM
 • Support Calls: 0
 • Completed Tasks: 1
 • [Task Description – Client Name]
 • late task - note here
`;
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); await ctx.addInitScript(s => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); for (const k in s) localStorage.setItem(k, s[k]); }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(4000);
  const imp = text => p.evaluate(async t => { const w = document.getElementById('fDay').contentWindow; w.importReportText(w.pasteReportClean(t)); await new Promise(r => setTimeout(r, 700)); const toast = (w.document.getElementById('toast') || {}).textContent || ''; const raw = localStorage.getItem('dayEndReport_v6') || ''; return { days: JSON.parse(raw).days, raw, toast }; }, text);
  let r = await imp(TPL); const d = r.days['2026-12-09'] || { hours: {} }, h11 = d.hours['11:00'] || {}, h12 = d.hours['12:00'] || {}, h19 = d.hours['19:00'] || {};
  check('hours 11, 12, 19 exist, no break hour', !!h11.tasks && !!h12.tasks && !!h19.tasks && !d.hours['15:00'] && !d.hours['03:00'], Object.keys(d.hours).join());
  check('calls keep text only', JSON.stringify(h11.calls) === JSON.stringify(['asked how to print a bill', 'wants the price list']), JSON.stringify(h11.calls));
  check('no phone numbers stored', !/9607000000|7000001/.test(r.raw));
  const a = h11.tasks[0], c = h11.tasks[1];
  check('"wellco pvt ltd" -> Wellco Private Limited + link + stage', a.deal === 'Wellco Private Limited' && a.number === L + '111111111' && a.stage === 'Interested' && a.notes === 'meeting confirmed for 2pm', JSON.stringify(a));
  check('typo "moolu mrat" -> Moolu Mart (latest stage)', c.deal === 'Moolu Mart' && c.number === L + '222222222' && c.stage === 'Demo Completed' || c.stage === 'Going Live', JSON.stringify(c));
  check('whatsapp item kept', h11.whatsapp.length === 1 && /Sunny Cafe/.test(JSON.stringify(h11.whatsapp)), JSON.stringify(h11.whatsapp));
  check('unknown deal imported by name, no link', h12.tasks[0].deal === 'orange' && !h12.tasks[0].number && h12.tasks[0].notes === 'not a number in use', JSON.stringify(h12.tasks[0]));
  check('meetings -> other', h12.other.length === 1 && /Yumna/.test(h12.other[0]), JSON.stringify(h12.other));
  check('placeholders ignored', !/\[Client Name\]|\[Meeting Type|\[Task Description/.test(r.raw));
  check('7 PM block lands on 19:00', h19.tasks.length === 1 && h19.tasks[0].deal === 'late task', JSON.stringify(h19.tasks));
  check('toast reports link counts', /Imported 8 entries/.test(r.toast) && /Linked 2/.test(r.toast), r.toast);
  const n0 = JSON.stringify(r.days['2026-12-09']);
  r = await imp(TPL);
  check('pasting again adds nothing', JSON.stringify(r.days['2026-12-09']) === n0 && /already here/.test(r.toast), r.toast);
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
